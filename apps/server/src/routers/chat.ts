import { toUIMessageStream } from "@ai-sdk/langchain";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatOllama } from "@langchain/ollama";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  generateText,
  streamText,
  type UIDataTypes,
  type UIMessage,
  type UIMessagePart,
  type UITools,
} from "ai";
import { eq } from "drizzle-orm";
import { Elysia } from "elysia";
import { ollama } from "ollama-ai-provider-v2";
import { z } from "zod";
import { conversations, messages } from "@/db/schema";
import { authPlugin } from "@/plugins/auth.plugin";
import { databasePlugin } from "@/plugins/database.plugin";
import { generateId } from "@/utils";

const DEFAULT_MODEL = "hf.co/scb10x/typhoon2.1-gemma3-4b-gguf:Q4_K_M";
const MAX_TITLE_LENGTH = 50;
const GENERATE_TITLE_PROMPT = `Generate a short, descriptive title (max 50 characters) for a conversation that starts with: "{{TEXT}}"`;

// const textPartSchema = z.object({
//   type: z.literal("text"),
//   text: z.string(),
// });

// const filePartSchema = z.object({
//   type: z.literal("file"),
//   file: z.object({
//     name: z.string(),
//     type: z.string(),
//     size: z.number(),
//   }),
// });

// const partSchema = z.union([textPartSchema, filePartSchema]);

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

export const chatRouter = new Elysia({ prefix: "/api/v1/chat" })
  .use(databasePlugin)
  .use(authPlugin)
  .post(
    "/",
    async ({ body, db, user }) => {
      // Create Ollama model instance
      const model = ollama(DEFAULT_MODEL);

      const conversation = await db.query.conversations.findFirst({
        where: eq(conversations.id, body.id),
      });

      const lastMessage = body.messages.at(-1);

      if (!lastMessage) {
        return {
          error: "No messages provided",
        };
      }

      if (!conversation) {
        const generateTitle = await generateText({
          model,
          prompt: GENERATE_TITLE_PROMPT.replace(
            "{{TEXT}}",
            lastMessage.parts[0].type === "text"
              ? lastMessage.parts[0].text
              : lastMessage.parts[0].file.name
          ),
        });

        const title = generateTitle.text
          .trim()
          .replace(/['"]/g, "")
          .substring(0, MAX_TITLE_LENGTH);

        await db.insert(conversations).values({
          id: body.id,
          userId: user.id,
          createdAt: new Date(),
          updatedAt: new Date(),
          isArchived: false,
          isDeleted: false,
          title: title || "New Conversation",
        });
      }

      await db.insert(messages).values({
        id: generateId(),
        content:
          lastMessage.parts[0].type === "text"
            ? lastMessage.parts[0].text
            : lastMessage.parts[0].file.name,
        role: lastMessage.role,
        parts: lastMessage.parts,
        conversationId: body.id,
        userId: user.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const uiMessages = convertToModelMessages(
        body.messages.map((message) => ({
          role: message.role as "user" | "assistant" | "system",
          parts: message.parts as UIMessagePart<UIDataTypes, UITools>[],
        }))
      );

      // Generate streaming response
      const result = streamText({
        model,
        messages: uiMessages,
      });

      // Return the UI message stream response with reasoning support
      return result.toUIMessageStreamResponse({
        sendReasoning: true,
      });
    },
    {
      body: ChatRequestSchema,
      auth: true,
    }
  );

export const chatV2Router = new Elysia({ prefix: "/api/v2/chat" }).post(
  "/",
  async ({ body }) => {
    const msgs = body.messages as UIMessage[];

    const prompt = ChatPromptTemplate.fromMessages([
      ["system", "You are a helpful and friendly AI assistant."],
      // แปลง UIMessage ให้เป็นรูปแบบที่ LangChain เข้าใจ
      ...convertToModelMessages(msgs),
    ]);

    const model = new ChatOllama({
      model: DEFAULT_MODEL,
      temperature: 0.7,
      streaming: true,
    });

    const chain = prompt.pipe(model);

    const stream = await chain.stream({});

    return createUIMessageStreamResponse({
      stream: toUIMessageStream(stream),
    });
  },
  {
    body: ChatRequestSchema,
    auth: true,
  }
);
