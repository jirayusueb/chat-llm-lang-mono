"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type FileUIPart, type UIMessage } from "ai";
import { MessageCircleIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from "@/components/ai-elements/reasoning";
import { getToken } from "@/lib/client";

const EMPTY_STATE_TITLE = "Start a conversation";
const EMPTY_STATE_DESCRIPTION =
  "Send a message to begin chatting with our AI assistant.";
const USER_AVATAR_SRC = "/avatars/user.png";
const ASSISTANT_AVATAR_SRC = "/avatars/assistant.png";
const USER_NAME = "You";
const ASSISTANT_NAME = "AI";
const MAX_FILES = 5;
const FILE_SIZE_MB = 10;
const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * BYTES_PER_KB;
const MAX_FILE_SIZE = FILE_SIZE_MB * BYTES_PER_MB;

// Custom wrapper component that handles form clearing
function ChatPromptInput({
  onMessageSubmit,
  isLoading,
}: {
  onMessageSubmit: (message: { text?: string; files?: FileUIPart[] }) => void;
  isLoading: boolean;
}) {
  const [key, setKey] = useState(0);

  const handleSubmit = useCallback(
    (message: { text?: string; files?: FileUIPart[] }) => {
      onMessageSubmit(message);
      // Force re-render to clear the form
      setKey((prev) => prev + 1);
    },
    [onMessageSubmit]
  );

  const handleError = useCallback(
    (
      error:
        | React.SyntheticEvent<HTMLFormElement, Event>
        | {
            code: "max_files" | "max_file_size" | "accept";
            message: string;
          }
    ) => {
      // Check if it's a file upload error object
      if (error && typeof error === "object" && "code" in error) {
        // Handle file upload errors with toast notifications
        switch (error.code) {
          case "max_files":
            toast.error("Too many files", {
              description: error.message,
            });
            break;
          case "max_file_size":
            toast.error("File too large", {
              description: error.message,
            });
            break;
          case "accept":
            toast.error("Invalid file type", {
              description: error.message,
            });
            break;
          default:
            toast.error("Upload error", {
              description: error.message,
            });
        }
      }
      // If it's a form event, we don't need to handle it for file uploads
    },
    []
  );

  return (
    <PromptInput
      accept="image/*"
      key={key}
      maxFileSize={MAX_FILE_SIZE}
      maxFiles={MAX_FILES}
      multiple
      onError={handleError}
      onSubmit={handleSubmit}
    >
      <PromptInputBody>
        <PromptInputAttachments>
          {(attachment) => <PromptInputAttachment data={attachment} />}
        </PromptInputAttachments>
        <PromptInputTextarea
          disabled={isLoading}
          placeholder="Type your message..."
        />
      </PromptInputBody>
      <PromptInputToolbar>
        <PromptInputTools>
          <PromptInputActionMenu>
            <PromptInputActionMenuTrigger />
            <PromptInputActionMenuContent>
              <PromptInputActionAddAttachments />
            </PromptInputActionMenuContent>
          </PromptInputActionMenu>
        </PromptInputTools>
        <PromptInputSubmit
          disabled={isLoading}
          status={isLoading ? "submitted" : undefined}
        />
      </PromptInputToolbar>
    </PromptInput>
  );
}

export function ChatPage() {
  const [isLoading, setIsLoading] = useState(false);
  const conversationRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, error } = useChat({
    transport: new DefaultChatTransport({
      api: "http://localhost:3000/api/v2/chat",
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    }),
    onError: (chatError: Error) => {
      // Handle chat error with toast notification
      setIsLoading(false);
      toast.error("Chat error", {
        description:
          chatError.message || "Failed to send message. Please try again.",
      });
    },
    onFinish: () => {
      setIsLoading(false);
    },
  });

  const handlePromptSubmit = (message: {
    text?: string;
    files?: FileUIPart[];
  }) => {
    if (!message.text?.trim() || isLoading) {
      return;
    }

    setIsLoading(true);
    sendMessage({
      text: message.text,
    });

    // Show success toast for message sent
    toast.success("Message sent", {
      description: "Your message has been sent successfully.",
    });
  };

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  });

  return (
    <div className="flex h-screen flex-col">
      {/* Chat Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto" ref={conversationRef}>
          <Conversation className="h-full">
            <ConversationContent className="min-h-full">
              {messages.length === 0 ? (
                <ConversationEmptyState
                  description={EMPTY_STATE_DESCRIPTION}
                  icon={<MessageCircleIcon className="h-8 w-8" />}
                  title={EMPTY_STATE_TITLE}
                />
              ) : (
                <div className="space-y-4 p-4">
                  {messages.map((message: UIMessage) => (
                    <Message from={message.role} key={message.id}>
                      <MessageAvatar
                        name={
                          message.role === "user" ? USER_NAME : ASSISTANT_NAME
                        }
                        src={
                          message.role === "user"
                            ? USER_AVATAR_SRC
                            : ASSISTANT_AVATAR_SRC
                        }
                      />
                      <MessageContent>
                        {message.parts.map((part, index) => {
                          switch (part.type) {
                            case "text":
                              return (
                                <div
                                  className="whitespace-pre-wrap"
                                  key={`${message.id}-${index}`}
                                >
                                  {part.text}
                                </div>
                              );
                            case "reasoning":
                              return (
                                <Reasoning
                                  className="w-full"
                                  isStreaming={
                                    isLoading &&
                                    index === message.parts.length - 1 &&
                                    message.id === messages.at(-1)?.id
                                  }
                                  key={`${message.id}-${index}`}
                                >
                                  <ReasoningTrigger />
                                  <ReasoningContent>
                                    {part.text}
                                  </ReasoningContent>
                                </Reasoning>
                              );
                            default:
                              return null;
                          }
                        })}
                      </MessageContent>
                    </Message>
                  ))}

                  {isLoading && (
                    <Message from="assistant">
                      <MessageAvatar
                        name={ASSISTANT_NAME}
                        src={ASSISTANT_AVATAR_SRC}
                      />
                      <MessageContent>
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground" />
                          <span className="text-muted-foreground text-sm">
                            AI is typing...
                          </span>
                        </div>
                      </MessageContent>
                    </Message>
                  )}
                </div>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
        </div>

        {/* Error Display */}
        {error && (
          <div className="border-t bg-destructive/10 p-4">
            <p className="text-destructive text-sm">
              Error:{" "}
              {error.message || "Something went wrong. Please try again."}
            </p>
          </div>
        )}

        {/* Input Area */}
        <div className="border-t bg-background p-4">
          <ChatPromptInput
            isLoading={isLoading}
            onMessageSubmit={handlePromptSubmit}
          />
        </div>
      </div>
    </div>
  );
}
