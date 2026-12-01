import { useState } from "react";
import { ArrowUp, Square } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/IconButton";
import { Textarea } from "@/components/ui/Textarea";

/**
 * Sticky bottom chat composer with Enter-to-send, Stop button during streaming, and threshold character counter.
 */
export function ChatComposer({
  onSend,
  onStop,
  disabled = false,
  isStreaming = false,
  placeholder = "Ask an on-topic question...",
  maxLength = 1000,
  className,
}) {
  const [value, setValue] = useState("");

  const trimmed = value.trim();
  const remaining = maxLength - value.length;
  const nearLimit = remaining <= Math.ceil(maxLength * 0.15);

  const handleSend = () => {
    if (disabled || isStreaming || !trimmed) return;
    onSend(trimmed);
    setValue("");
  };

  return (
    <div
      className={cn(
        "border-t border-border bg-bg/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6",
        className
      )}
    >
      <div className="mx-auto max-w-3xl">
        <div
          className={cn(
            "flex items-end gap-2 rounded-lg border bg-surface px-3 py-2",
            "transition-colors duration-150 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent/40",
            "border-border"
          )}
        >
          <label htmlFor="chat-composer-input" className="sr-only">
            Message input
          </label>
          <Textarea
            id="chat-composer-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onSubmitShortcut={handleSend}
            disabled={disabled || isStreaming}
            maxLength={maxLength}
            minRows={1}
            maxRows={8}
            placeholder={isStreaming ? "Generating reply..." : placeholder}
            className="py-1.5"
          />

          {isStreaming ? (
            <IconButton
              label="Stop generating"
              icon={<Square className="fill-current" />}
              variant="danger"
              size="md"
              onClick={onStop}
            />
          ) : (
            <IconButton
              label="Send message"
              icon={<ArrowUp strokeWidth={2} />}
              variant="primary"
              size="md"
              disabled={disabled || !trimmed}
              onClick={handleSend}
            />
          )}
        </div>

        <div className="mt-1.5 flex items-center justify-between px-1 text-xs text-fg-subtle">
          <span>Enter to send &bull; Shift+Enter for new line</span>
          <span
            aria-live={nearLimit ? "polite" : "off"}
            className={cn(nearLimit && "font-medium text-warning")}
          >
            {value.length}/{maxLength}
          </span>
        </div>
      </div>
    </div>
  );
}

export default ChatComposer;
