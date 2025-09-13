"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { MessageCircleIcon, SendIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const EMPTY_STATE_TITLE = "Start a conversation";
const EMPTY_STATE_DESCRIPTION =
  "Send a message to begin chatting with our AI assistant.";
const USER_AVATAR_SRC = "/avatars/user.png";
const ASSISTANT_AVATAR_SRC = "/avatars/assistant.png";
const USER_NAME = "You";
const ASSISTANT_NAME = "AI";

export function ChatPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [input, setInput] = useState("");
  const conversationRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, error } = useChat({
    transport: new DefaultChatTransport({
      api: "http://localhost:3000/api/chat",
    }),
    onError: (_chatError: Error) => {
      // Handle chat error
      setIsLoading(false);
    },
    onFinish: () => {
      setIsLoading(false);
    },
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) {
      return;
    }

    setIsLoading(true);
    sendMessage({
      text: input,
    });
    setInput("");
  };

  const isDisabled = isLoading;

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
                        <div className="whitespace-pre-wrap">
                          {message.parts
                            .filter((part) => part.type === "text")
                            .map((part) => part.text)
                            .join("")}
                        </div>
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
          <form className="flex gap-2" onSubmit={handleFormSubmit}>
            <div className="flex-1">
              <Textarea
                className="min-h-[44px] resize-none"
                disabled={isDisabled}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                rows={1}
                value={input}
              />
            </div>
            <Button
              className="shrink-0"
              disabled={isDisabled}
              size="icon"
              type="submit"
            >
              <SendIcon className="h-4 w-4" />
              <span className="sr-only">Send message</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
