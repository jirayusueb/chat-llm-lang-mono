import { and, desc, eq } from "drizzle-orm";
import { err, ok, type Result, ResultAsync } from "neverthrow";
import { db } from "../db";
import type { Conversation } from "../db/schema/conversation.schema";
import {
  conversations,
  type NewConversation,
} from "../db/schema/conversation.schema";
import { generateId } from "../utils/uuid";
import { generateConversationTitleUsecase } from "./generate-conversation-title.usecase";

/**
 * Create a new conversation
 *
 * @param userId - The user ID creating the conversation
 * @param title - Optional title for the conversation
 * @param firstMessage - Optional first message to generate title from
 * @returns Promise<Result<Conversation, Error>> - Created conversation or error
 */
export async function createConversationUsecase(
  userId: string,
  title?: string,
  firstMessage?: string
): Promise<Result<Conversation, Error>> {
  // Generate title if not provided
  let conversationTitle = title;
  if (!conversationTitle && firstMessage) {
    const titleResult = await generateConversationTitleUsecase(firstMessage);
    if (titleResult.isOk()) {
      conversationTitle = titleResult.value;
    }
  }

  const newConversation: NewConversation = {
    id: generateId(),
    title: conversationTitle || "New Conversation",
    userId,
    createdAt: new Date(),
    updatedAt: new Date(),
    isArchived: false,
    isDeleted: false,
  };

  const result = await ResultAsync.fromPromise(
    db.insert(conversations).values(newConversation).returning(),
    (error) =>
      error instanceof Error
        ? error
        : new Error("Failed to create conversation")
  );

  if (result.isErr()) {
    return err(result.error);
  }

  return ok(result.value[0]);
}

/**
 * Get conversations for a user
 *
 * @param userId - The user ID
 * @param includeArchived - Whether to include archived conversations
 * @returns Promise<Result<Conversation[], Error>> - User's conversations or error
 */
export async function getUserConversationsUsecase(
  userId: string,
  includeArchived = false
): Promise<Result<Conversation[], Error>> {
  const result = await ResultAsync.fromPromise(
    db
      .select()
      .from(conversations)
      .where(
        includeArchived
          ? eq(conversations.userId, userId)
          : and(
              eq(conversations.userId, userId),
              eq(conversations.isArchived, false),
              eq(conversations.isDeleted, false)
            )
      )
      .orderBy(
        desc(conversations.lastMessageAt),
        desc(conversations.createdAt)
      ),
    (error) =>
      error instanceof Error ? error : new Error("Failed to get conversations")
  );

  if (result.isErr()) {
    return err(result.error);
  }

  return ok(result.value);
}

/**
 * Update conversation title
 *
 * @param conversationId - The conversation ID
 * @param userId - The user ID (for authorization)
 * @param newTitle - The new title
 * @returns Promise<Result<Conversation, Error>> - Updated conversation or error
 */
export async function updateConversationTitleUsecase(
  conversationId: string,
  userId: string,
  newTitle: string
): Promise<Result<Conversation, Error>> {
  const result = await ResultAsync.fromPromise(
    db
      .update(conversations)
      .set({
        title: newTitle,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(conversations.id, conversationId),
          eq(conversations.userId, userId)
        )
      )
      .returning(),
    (error) =>
      error instanceof Error
        ? error
        : new Error("Failed to update conversation")
  );

  if (result.isErr()) {
    return err(result.error);
  }

  const [updatedConversation] = result.value;
  if (!updatedConversation) {
    return err(new Error("Conversation not found or access denied"));
  }

  return ok(updatedConversation);
}

/**
 * Archive a conversation
 *
 * @param conversationId - The conversation ID
 * @param userId - The user ID (for authorization)
 * @returns Promise<Result<Conversation, Error>> - Archived conversation or error
 */
export async function archiveConversationUsecase(
  conversationId: string,
  userId: string
): Promise<Result<Conversation, Error>> {
  const result = await ResultAsync.fromPromise(
    db
      .update(conversations)
      .set({
        isArchived: true,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(conversations.id, conversationId),
          eq(conversations.userId, userId)
        )
      )
      .returning(),
    (error) =>
      error instanceof Error
        ? error
        : new Error("Failed to archive conversation")
  );

  if (result.isErr()) {
    return err(result.error);
  }

  const [archivedConversation] = result.value;
  if (!archivedConversation) {
    return err(new Error("Conversation not found or access denied"));
  }

  return ok(archivedConversation);
}
