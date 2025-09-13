import { and, desc, eq } from "drizzle-orm";
import { err, ok, type Result, ResultAsync } from "neverthrow";
import { db } from "../db";
import {
  conversations,
  type Message,
  messages,
  type NewMessage,
} from "../db/schema/conversation.schema";
import { generateId } from "../utils/uuid";

/**
 * Create a new message
 *
 * @param messageData - The message data
 * @returns Promise<Result<Message, Error>> - Created message or error
 */
export async function createMessageUsecase(
  messageData: Omit<NewMessage, "id" | "createdAt" | "updatedAt">
): Promise<Result<Message, Error>> {
  const newMessage: NewMessage = {
    id: generateId(),
    ...messageData,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await ResultAsync.fromPromise(
    db.insert(messages).values(newMessage).returning(),
    (error) =>
      error instanceof Error ? error : new Error("Failed to create message")
  );

  if (result.isErr()) {
    return err(result.error);
  }

  const [createdMessage] = result.value;

  // Update conversation's lastMessageAt
  await db
    .update(conversations)
    .set({
      lastMessageAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(conversations.id, messageData.conversationId));

  return ok(createdMessage);
}

/**
 * Get messages for a conversation
 *
 * @param conversationId - The conversation ID
 * @param userId - The user ID (for authorization)
 * @param limit - Maximum number of messages to return
 * @param offset - Number of messages to skip
 * @returns Promise<Result<Message[], Error>> - Messages or error
 */
export async function getConversationMessagesUsecase(
  conversationId: string,
  userId: string,
  limit = 50,
  offset = 0
): Promise<Result<Message[], Error>> {
  // First verify the conversation belongs to the user
  const conversationResult = await ResultAsync.fromPromise(
    db
      .select({ id: conversations.id })
      .from(conversations)
      .where(
        and(
          eq(conversations.id, conversationId),
          eq(conversations.userId, userId),
          eq(conversations.isDeleted, false)
        )
      )
      .limit(1),
    (error) =>
      error instanceof Error
        ? error
        : new Error("Failed to verify conversation access")
  );

  if (conversationResult.isErr()) {
    return err(conversationResult.error);
  }

  if (conversationResult.value.length === 0) {
    return err(new Error("Conversation not found or access denied"));
  }

  const messagesResult = await ResultAsync.fromPromise(
    db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(desc(messages.createdAt))
      .limit(limit)
      .offset(offset),
    (error) =>
      error instanceof Error ? error : new Error("Failed to get messages")
  );

  if (messagesResult.isErr()) {
    return err(messagesResult.error);
  }

  return ok(messagesResult.value.reverse()); // Return in chronological order
}

/**
 * Update a message
 *
 * @param messageId - The message ID
 * @param userId - The user ID (for authorization)
 * @param updates - The updates to apply
 * @returns Promise<Result<Message, Error>> - Updated message or error
 */
export async function updateMessageUsecase(
  messageId: string,
  userId: string,
  updates: Partial<Pick<Message, "content" | "metadata">>
): Promise<Result<Message, Error>> {
  const result = await ResultAsync.fromPromise(
    db
      .update(messages)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(and(eq(messages.id, messageId), eq(messages.userId, userId)))
      .returning(),
    (error) =>
      error instanceof Error ? error : new Error("Failed to update message")
  );

  if (result.isErr()) {
    return err(result.error);
  }

  const [updatedMessage] = result.value;
  if (!updatedMessage) {
    return err(new Error("Message not found or access denied"));
  }

  return ok(updatedMessage);
}

/**
 * Delete a message (soft delete by updating metadata)
 *
 * @param messageId - The message ID
 * @param userId - The user ID (for authorization)
 * @returns Promise<Result<Message, Error>> - Deleted message or error
 */
export async function deleteMessageUsecase(
  messageId: string,
  userId: string
): Promise<Result<Message, Error>> {
  const result = await ResultAsync.fromPromise(
    db
      .update(messages)
      .set({
        metadata: { deleted: true, deletedAt: new Date().toISOString() },
        updatedAt: new Date(),
      })
      .where(and(eq(messages.id, messageId), eq(messages.userId, userId)))
      .returning(),
    (error) =>
      error instanceof Error ? error : new Error("Failed to delete message")
  );

  if (result.isErr()) {
    return err(result.error);
  }

  const [deletedMessage] = result.value;
  if (!deletedMessage) {
    return err(new Error("Message not found or access denied"));
  }

  return ok(deletedMessage);
}

/**
 * Get recent messages across all conversations for a user
 *
 * @param userId - The user ID
 * @param limit - Maximum number of messages to return
 * @returns Promise<Result<Message[], Error>> - Recent messages or error
 */
export async function getRecentMessagesUsecase(
  userId: string,
  limit = 20
): Promise<Result<Message[], Error>> {
  const result = await ResultAsync.fromPromise(
    db
      .select()
      .from(messages)
      .innerJoin(conversations, eq(messages.conversationId, conversations.id))
      .where(
        and(
          eq(conversations.userId, userId),
          eq(conversations.isDeleted, false)
        )
      )
      .orderBy(desc(messages.createdAt))
      .limit(limit),
    (error) =>
      error instanceof Error
        ? error
        : new Error("Failed to get recent messages")
  );

  if (result.isErr()) {
    return err(result.error);
  }

  return ok(result.value.map((row) => row.messages));
}
