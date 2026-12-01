import { lazy, memo, Suspense } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { getBotMeta } from "@/lib/constants";
import { formatRelativeTime } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { BotIcon } from "@/components/chat/BotIcon";
import { OffTopicNotice } from "@/components/chat/OffTopicNotice";
import { RatingControl } from "@/components/chat/RatingControl";

const MarkdownContent = lazy(() => import("./MarkdownContent"));

export const MessageBubble = memo(function MessageBubble({
  message,
  botSlug = "",
  botName = "Assistant",
  suggestedQuestions,
  onPickSuggestion,
  onRate,
  onRetry,
}) {
  const prefersReduced = useReducedMotion();

  const isUser = message.role === "user" || message.sender === "user";
  const isRefused = message.status === "refused" || message.sender === "system";
  const isError = message.status === "error";
  const isStreaming = message.isStreaming || message.status === "streaming";

  const meta = getBotMeta(botSlug);
  const timeLabel = formatRelativeTime(message.createdAt);

  if (isRefused) {
    return (
      <div className="flex items-start gap-3 py-1.5">
        <Avatar size="sm" tone={meta.accent} icon={<BotIcon slug={botSlug} />} name={botName} />
        <OffTopicNotice
          content={message.content}
          botSlug={botSlug}
          suggestedQuestions={suggestedQuestions}
          onPickSuggestion={onPickSuggestion}
        />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-start gap-3 py-1.5">
        <Avatar size="sm" icon={<AlertCircle className="text-danger" />} name="Error" />
        <div
          role="alert"
          className="max-w-[68ch] rounded-lg border border-danger/40 bg-danger/10 p-4 text-sm text-fg"
        >
          <p className="font-medium text-danger">Response failed</p>
          <p className="mt-1 text-fg-muted">{message.content}</p>
          {typeof onRetry === "function" && (
            <div className="mt-3">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<RotateCcw strokeWidth={1.5} />}
                onClick={onRetry}
              >
                Retry
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
      className={cn(
        "flex items-start gap-3 py-1.5",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {!isUser && (
        <Avatar
          size="sm"
          tone={meta.accent}
          icon={<BotIcon slug={botSlug} />}
          name={botName}
        />
      )}

      <div
        className={cn(
          "group flex max-w-[68ch] flex-col gap-1.5 rounded-lg border px-4 py-3 text-sm sm:text-base",
          isUser
            ? "border-accent/30 bg-accent/10 text-fg"
            : "border-border bg-surface text-fg"
        )}
      >
        <div className="break-words">
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
          ) : (
            <Suspense
              fallback={
                <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
              }
            >
              <MarkdownContent content={message.content || ""} />
            </Suspense>
          )}
          {isStreaming && <span className="streaming-cursor" aria-hidden="true" />}
        </div>

        <div className="flex items-center justify-between gap-4 pt-1 text-xs text-fg-subtle">
          {timeLabel && <span>{timeLabel}</span>}
          {!isUser && !isStreaming && message._id && !String(message._id).startsWith("assistant-") && (
            <RatingControl
              value={message.rating ?? null}
              onRate={(next) => onRate?.(message._id, next)}
            />
          )}
        </div>
      </div>
    </motion.div>
  );
});

export default MessageBubble;
