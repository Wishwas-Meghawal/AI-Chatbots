import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Avatar } from "@/components/ui/Avatar";
import { BotIcon } from "@/components/chat/BotIcon";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { getBotMeta } from "@/lib/constants";

const WINDOW_STEP = 200;

/**
 * Scrollable live chat log with smart bottom stickiness, "New message" jump pill, and windowing >200 msgs.
 */
export function MessageList({
  messages = [],
  isLoading = false,
  isTyping = false,
  isStreaming = false,
  botSlug = "",
  botName = "Assistant",
  suggestedQuestions,
  onPickSuggestion,
  onRate,
  onRetry,
  className,
}) {
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const [showJumpPill, setShowJumpPill] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(WINDOW_STEP);

  const meta = getBotMeta(botSlug);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const near = distanceFromBottom < 80;
    isNearBottomRef.current = near;
    if (near) setShowJumpPill(false);
  }, []);

  const scrollToBottom = useCallback((behavior = "smooth") => {
    bottomRef.current?.scrollIntoView({ behavior });
    setShowJumpPill(false);
    isNearBottomRef.current = true;
  }, []);

  useEffect(() => {
    if (isNearBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: isStreaming ? "auto" : "smooth" });
    } else if (messages.length > 0) {
      setShowJumpPill(true);
    }
  }, [messages.length, isTyping, isStreaming, messages[messages.length - 1]?.content]);

  if (isLoading) {
    return (
      <div className={cn("flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-6", className)} aria-label="Loading messages">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="flex justify-end">
            <Skeleton className="h-12 w-2/3 rounded-lg" />
          </div>
          <div className="flex items-start gap-3">
            <Skeleton className="size-8 rounded-lg shrink-0" />
            <Skeleton className="h-24 w-3/4 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  const startIdx = Math.max(0, messages.length - visibleLimit);
  const visibleMessages = messages.slice(startIdx);
  const hasOlder = startIdx > 0;

  return (
    <div className="relative flex-1 overflow-hidden flex flex-col">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-label="Conversation messages"
        className={cn("flex-1 overflow-y-auto px-4 py-6 sm:px-6", className)}
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          {hasOlder && (
            <div className="flex justify-center pb-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setVisibleLimit((prev) => prev + WINDOW_STEP)}
              >
                Load earlier messages ({startIdx} remaining)
              </Button>
            </div>
          )}

          {visibleMessages.map((msg, idx) => (
            <MessageBubble
              key={msg._id || `msg-${startIdx + idx}`}
              message={msg}
              botSlug={botSlug}
              botName={botName}
              suggestedQuestions={suggestedQuestions}
              onPickSuggestion={onPickSuggestion}
              onRate={onRate}
              onRetry={onRetry}
            />
          ))}

          {isTyping && (
            <div className="flex items-start gap-3 py-1.5">
              <Avatar
                size="sm"
                tone={meta.accent}
                icon={<BotIcon slug={botSlug} />}
                name={botName}
              />
              <TypingIndicator botName={botName} />
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {showJumpPill && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => scrollToBottom("smooth")}
            rightIcon={<ArrowDown strokeWidth={1.5} />}
            className="pointer-events-auto shadow-overlay"
          >
            New message
          </Button>
        </div>
      )}
    </div>
  );
}

export default MessageList;
