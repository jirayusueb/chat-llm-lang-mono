import { toUIMessageStream } from "@ai-sdk/langchain";
import { PostgresChatMessageHistory } from "@langchain/community/stores/message/postgres";
import {
  AIMessage,
  type BaseMessage,
  HumanMessage,
  type MessageContent,
  SystemMessage,
  trimMessages,
} from "@langchain/core/messages";
import { StringOutputParser } from "@langchain/core/output_parsers";
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from "@langchain/core/prompts";
import { encodingForModel } from "@langchain/core/utils/tiktoken";
import { ChatOllama } from "@langchain/ollama";
import { createUIMessageStreamResponse, type UIMessage } from "ai";
import { eq } from "drizzle-orm";
import { Elysia } from "elysia";
import { Pool } from "pg";
import { z } from "zod";
import type { Database } from "@/db";
import { conversations } from "@/db/schema";
import { authPlugin } from "@/plugins/auth.plugin";
import { databasePlugin } from "@/plugins/database.plugin";
import { HTTP_STATUS, sendErrorResponse } from "@/utils";
import { err, ok, R, type Result } from "@/utils/result";

const DEFAULT_MODEL = "hf.co/scb10x/typhoon2.1-gemma3-4b-gguf:Q4_K_M";

const ChatRequestSchema = z.object({
  id: z.string(),
  messages: z.array(
    z.object({
      id: z.string(),
      role: z.enum(["user", "assistant", "system", "tool"]),
      parts: z.array(z.any()),
    })
  ),
});

// Custom error types for better error handling
class ChatError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = "ChatError";
    this.code = code;
  }
}

class ValidationError extends ChatError {
  constructor(message: string) {
    super(message, "VALIDATION_ERROR");
    this.name = "ValidationError";
  }
}

class ModelError extends ChatError {
  constructor(message: string) {
    super(message, "MODEL_ERROR");
    this.name = "ModelError";
  }
}

class DatabaseError extends ChatError {
  constructor(message: string) {
    super(message, "DATABASE_ERROR");
    this.name = "DatabaseError";
  }
}

type Encoding = {
  encode: (text: string) => number[];
  free?: () => void;
};

let encPromise: Promise<Encoding> | undefined;

function getEncoder(): Promise<Result<Encoding, ModelError>> {
  if (!encPromise) {
    encPromise = encodingForModel("gpt-4o-mini").catch(() =>
      encodingForModel("gpt-4")
    );
  }

  return encPromise
    .then((encoder) => ok(encoder))
    .catch((error) =>
      err(new ModelError(`Failed to initialize encoder: ${error.message}`))
    );
}

async function strTokenCounter(
  content: MessageContent
): Promise<Result<number, ModelError>> {
  const encoderResult = await getEncoder();

  if (encoderResult.isErr()) {
    return encoderResult;
  }

  const enc = encoderResult.value;

  const result = R.try(() => {
    let tokenCount: number;

    if (typeof content === "string") {
      tokenCount = enc.encode(content).length;
    } else if (Array.isArray(content)) {
      tokenCount = enc.encode(
        content
          .map((p) => (p.type === "text" ? p.text : JSON.stringify(p)))
          .join(" ")
      ).length;
    } else {
      tokenCount = enc.encode(String(content ?? "")).length;
    }

    return tokenCount;
  });

  return result.mapErr(
    (error) => new ModelError(`Failed to count tokens: ${error.message}`)
  );
}

async function tiktokenCounter(
  messages: BaseMessage[]
): Promise<Result<number, ModelError>> {
  let total = 0;

  for (const m of messages) {
    let role: string;
    if (m instanceof HumanMessage) {
      role = "user";
    } else if (m instanceof AIMessage) {
      role = "assistant";
    } else if (m instanceof SystemMessage) {
      role = "system";
    } else {
      role = "unknown";
    }

    const roleTokenResult = await strTokenCounter(role);
    if (roleTokenResult.isErr()) {
      return roleTokenResult;
    }
    total += roleTokenResult.value;

    const contentTokenResult = await strTokenCounter(m.content);
    if (contentTokenResult.isErr()) {
      return contentTokenResult;
    }
    total += contentTokenResult.value;
  }

  return ok(total);
}

// Service functions using Result pattern
function validateChatRequest(body: {
  id: string;
  messages: unknown[];
}): Result<{ id: string; messages: UIMessage[] }, ValidationError> {
  if (!body.id || typeof body.id !== "string") {
    return err(new ValidationError("Conversation ID is required"));
  }

  if (
    !(body.messages && Array.isArray(body.messages)) ||
    body.messages.length === 0
  ) {
    return err(
      new ValidationError("Messages array is required and cannot be empty")
    );
  }

  // Type guard to ensure messages are UIMessage objects
  const messages = body.messages.filter((m): m is UIMessage => {
    if (typeof m !== "object" || m === null) {
      return false;
    }

    const message = m as Record<string, unknown>;

    return (
      "id" in message &&
      "role" in message &&
      "parts" in message &&
      typeof message.id === "string" &&
      ["user", "assistant", "system"].includes(message.role as string) &&
      Array.isArray(message.parts)
    );
  });

  if (messages.length === 0) {
    return err(new ValidationError("No valid messages found"));
  }

  const lastUserMsg = messages.filter((m) => m.role === "user")?.pop();
  const input = lastUserMsg?.parts.find((p) => p.type === "text")?.text;

  if (!input || typeof input !== "string" || input.trim().length === 0) {
    return err(new ValidationError("No valid input found in messages"));
  }

  return ok({ id: body.id, messages });
}

async function ensureConversationExists(
  conversationId: string,
  userId: string,
  db: Database
): Promise<Result<void, DatabaseError>> {
  const result = await R.tryAsync(async () => {
    const conversation = await db.query.conversations.findFirst({
      where: eq(conversations.id, conversationId),
    });

    if (!conversation) {
      await db.insert(conversations).values({
        id: conversationId,
        title: "New Conversation",
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    return;
  });

  return result.mapErr(
    (error) =>
      new DatabaseError(
        `Failed to ensure conversation exists: ${error.message}`
      )
  );
}

function createMessageHistory(
  conversationId: string
): Result<PostgresChatMessageHistory, DatabaseError> {
  return R.try(() => {
    return new PostgresChatMessageHistory({
      sessionId: conversationId,
      tableName: "messages",
      pool: new Pool({
        connectionString: process.env.DATABASE_URL as string,
      }),
    });
  }).mapErr(
    (error) =>
      new DatabaseError(`Failed to create message history: ${error.message}`)
  );
}

async function getMessageHistory(
  msgHistory: PostgresChatMessageHistory
): Promise<Result<BaseMessage[], DatabaseError>> {
  const result = await R.tryAsync(async () => {
    return await msgHistory.getMessages();
  });

  return result.mapErr(
    (error) =>
      new DatabaseError(`Failed to get message history: ${error.message}`)
  );
}

async function processMessageHistory(
  history: BaseMessage[],
  input: string
): Promise<
  Result<
    {
      trimmedWindow: BaseMessage[];
      recentWindow: BaseMessage[];
      overflowSummary: string;
    },
    ModelError
  >
> {
  const result = await R.tryAsync(async () => {
    // Create a token counter that returns a number instead of Result for trimMessages
    const tokenCounter = async (messages: BaseMessage[]): Promise<number> => {
      const result = await tiktokenCounter(messages);
      return result.isOk() ? result.value : 0;
    };

    const trimmedWindow = await trimMessages(history, {
      maxTokens: 1500,
      strategy: "last",
      tokenCounter,
    });

    const recentWindowWithoutCurrentInput: BaseMessage[] = trimmedWindow.filter(
      (msg) => {
        if (msg instanceof HumanMessage && msg.content === input) {
          return false;
        }
        return true;
      }
    );

    let overflowSummary = "";

    const windowSet = new Set(trimmedWindow);
    const overflow = history.filter((m) => !windowSet.has(m));

    if (overflow.length > 0) {
      const model = new ChatOllama({
        model: DEFAULT_MODEL,
        temperature: 0.7,
        streaming: false,
      });

      const summarizerPrompt = ChatPromptTemplate.fromMessages([
        ["system", "สรุปบทสนทนาให้สั้นที่สุด เป็นภาษาไทย เก็บเฉพาะสาระสำคัญ"],
        ["human", "สรุปข้อความต่อไปนี้:\n\n{history}"],
      ]);

      const summarizer = summarizerPrompt
        .pipe(model)
        .pipe(new StringOutputParser());

      const historyText = overflow
        .map((m) => {
          if (m instanceof HumanMessage) {
            return `ผู้ใช้: ${m.content}`;
          }
          if (m instanceof AIMessage) {
            return `ผู้ช่วย: ${m.content}`;
          }
          return `ระบบ: ${String(m.content)}`;
        })
        .join("\n");

      // Use R.tryAsync for the summary generation
      const summaryResult = await R.tryAsync(async () => {
        return await summarizer.invoke({ history: historyText });
      });

      if (summaryResult.isOk()) {
        overflowSummary = summaryResult.value;
      } else {
        console.warn("overflow summary failed", summaryResult.error);
        // Continue without summary rather than failing
      }
    }

    return {
      trimmedWindow,
      recentWindow: recentWindowWithoutCurrentInput,
      overflowSummary,
    };
  });

  return result.mapErr(
    (error) =>
      new ModelError(`Failed to process message history: ${error.message}`)
  );
}

async function createChatStream(
  input: string,
  summary: string,
  recentWindow: BaseMessage[]
): Promise<Result<ReadableStream<string>, ModelError>> {
  const result = await R.tryAsync(async () => {
    const model = new ChatOllama({
      model: DEFAULT_MODEL,
      temperature: 0.7,
      streaming: true,
    });

    const prompt = ChatPromptTemplate.fromMessages([
      ["system", "คุณคือผู้ช่วยที่ตอบชัดเจน และตอบเป็นภาษาไทยเมื่อผู้ใช้ถามเป็นไทย"],
      ["system", "สรุปย่อบริบทก่อนหน้า (สั้นที่สุด): {summary}"],
      new MessagesPlaceholder("recent_window"),
      ["human", "{input}"],
    ]);

    const chain = prompt.pipe(model).pipe(new StringOutputParser());

    return await chain.stream({
      input,
      summary,
      recent_window: recentWindow,
    });
  });

  return result.mapErr(
    (error) => new ModelError(`Failed to create chat stream: ${error.message}`)
  );
}

async function addUserMessage(
  msgHistory: PostgresChatMessageHistory,
  input: string
): Promise<Result<void, DatabaseError>> {
  const result = await R.tryAsync(async () => {
    await msgHistory.addUserMessage(input);
    return;
  });

  return result.mapErr(
    (error) => new DatabaseError(`Failed to add user message: ${error.message}`)
  );
}

export const chatRouter = new Elysia({ prefix: "/api/chat" })
  .use(databasePlugin)
  .use(authPlugin)
  .post(
    "/",
    async ({ body, db, user, status }) => {
      // Validate request
      const validationResult = validateChatRequest(body);
      if (validationResult.isErr()) {
        status(HTTP_STATUS.BAD_REQUEST);
        return sendErrorResponse(
          validationResult.error.message,
          HTTP_STATUS.BAD_REQUEST
        );
      }

      const { id: conversationId, messages } = validationResult.value;
      const lastUserMsg = messages.filter((m) => m.role === "user")?.pop();
      const input = lastUserMsg?.parts.find((p) => p.type === "text")?.text;

      if (!input) {
        status(HTTP_STATUS.BAD_REQUEST);
        return sendErrorResponse(
          "No valid input found",
          HTTP_STATUS.BAD_REQUEST
        );
      }

      // Ensure conversation exists
      const conversationResult = await ensureConversationExists(
        conversationId,
        user.id,
        db
      );
      if (conversationResult.isErr()) {
        status(HTTP_STATUS.INTERNAL_SERVER_ERROR);
        return sendErrorResponse(
          conversationResult.error.message,
          HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
      }

      // Create message history
      const msgHistoryResult = createMessageHistory(conversationId);
      if (msgHistoryResult.isErr()) {
        status(HTTP_STATUS.INTERNAL_SERVER_ERROR);
        return sendErrorResponse(
          msgHistoryResult.error.message,
          HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
      }

      const msgHistory = msgHistoryResult.value;

      // Get message history
      const historyResult = await getMessageHistory(msgHistory);
      if (historyResult.isErr()) {
        status(HTTP_STATUS.INTERNAL_SERVER_ERROR);
        return sendErrorResponse(
          historyResult.error.message,
          HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
      }

      const history = historyResult.value;

      // Process message history
      const processResult = await processMessageHistory(history, input);
      if (processResult.isErr()) {
        status(HTTP_STATUS.INTERNAL_SERVER_ERROR);
        return sendErrorResponse(
          processResult.error.message,
          HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
      }

      const { recentWindow, overflowSummary } = processResult.value;
      const summaryForThisTurn = [overflowSummary].filter(Boolean).join("\n");

      // Create chat stream
      const streamResult = await createChatStream(
        input,
        summaryForThisTurn,
        recentWindow
      );
      if (streamResult.isErr()) {
        status(HTTP_STATUS.INTERNAL_SERVER_ERROR);
        return sendErrorResponse(
          streamResult.error.message,
          HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
      }

      const stream = streamResult.value;

      // Add user message to history (fire and forget)
      addUserMessage(msgHistory, input).catch((error) => {
        console.error("Failed to add user message to history:", error);
      });

      return createUIMessageStreamResponse({
        stream: toUIMessageStream(stream),
        headers: conversationId
          ? { "x-session-id": conversationId }
          : undefined,
      });
    },
    {
      body: ChatRequestSchema,
      auth: true,
    }
  );
