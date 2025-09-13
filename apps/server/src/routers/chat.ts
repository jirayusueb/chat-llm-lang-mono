import { convertToModelMessages, streamText } from "ai";
import { Elysia } from "elysia";
import { ok, type Result } from "neverthrow";
import { ollama } from "ollama-ai-provider-v2";
import { z } from "zod";

const INTERNAL_SERVER_ERROR_STATUS = 500;
const DEFAULT_MODEL = "hf.co/scb10x/typhoon2.1-gemma3-4b-gguf:Q4_K_M";

const ChatRequestSchema = z.object({
  id: z.string(),
  messages: z.array(z.any()),
});

type ChatRequest = z.infer<typeof ChatRequestSchema>;

// Error types
type ChatError =
  | { type: "STREAM_ERROR"; message: string }
  | { type: "UNKNOWN_ERROR"; message: string };

function createStreamResponse(
  messages: ChatRequest["messages"]
): Result<Response, ChatError> {
  // Create Ollama model instance
  const model = ollama(DEFAULT_MODEL);

  // Generate streaming response
  const result = streamText({
    model,
    messages: convertToModelMessages(messages),
  });

  // Return the UI message stream response
  return ok(result.toUIMessageStreamResponse());
}

export const chatRouter = new Elysia({ prefix: "/api/chat" }).post(
  "/",
  ({ body, set }) => {
    // Create stream response using neverthrow
    const streamResult = createStreamResponse(body.messages);

    if (streamResult.isErr()) {
      set.status = INTERNAL_SERVER_ERROR_STATUS;
      return { error: streamResult.error.message };
    }

    return streamResult.value;
  },
  {
    body: ChatRequestSchema,
  }
);
