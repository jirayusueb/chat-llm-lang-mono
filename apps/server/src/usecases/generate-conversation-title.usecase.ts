import { generateText } from "ai";
import { err, ok, type Result, ResultAsync } from "neverthrow";
import { ollama } from "ollama-ai-provider-v2";

/**
 * Generate a conversation title based on the first message content
 *
 * @param firstMessage - The first message content in the conversation
 * @returns Promise<Result<string, Error>> - Generated title or error
 */
export async function generateConversationTitleUsecase(
  firstMessage: string
): Promise<Result<string, Error>> {
  const result = await ResultAsync.fromPromise(
    generateText({
      model: ollama("llama3.2:3b"),
      prompt: `Generate a short, descriptive title (max 50 characters) for a conversation that starts with: "${firstMessage}"`,
    }),
    (error) =>
      error instanceof Error ? error : new Error("Failed to generate title")
  );

  if (result.isErr()) {
    return err(result.error);
  }

  // Clean up the title
  const MAX_TITLE_LENGTH = 50;
  const title = result.value.text
    .trim()
    .replace(/['"]/g, "")
    .substring(0, MAX_TITLE_LENGTH);

  return ok(title || "New Conversation");
}
