import { Link } from "react-router-dom";
import { Compass, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { BOT_TONE_CLASSES, getBotMeta, getBotSuggestedQuestions } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

/**
 * Rendered when a domain-scoped bot refuses an off-topic or emergency prompt.
 * Offers on-topic quick suggestions and a navigation shortcut to pick another bot.
 */
export function OffTopicNotice({
  content,
  botSlug = "",
  suggestedQuestions,
  onPickSuggestion,
  className,
}) {
  const meta = getBotMeta(botSlug);
  const tone = BOT_TONE_CLASSES[meta.accent] || BOT_TONE_CLASSES.coding;
  const suggestions = getBotSuggestedQuestions(botSlug, suggestedQuestions).slice(0, 2);

  return (
    <div
      role="status"
      className={cn(
        "max-w-[68ch] rounded-lg border bg-surface p-4 text-fg",
        tone.border,
        className
      )}
    >
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
        <ShieldAlert className={cn("size-4 shrink-0", tone.text)} strokeWidth={1.5} aria-hidden="true" />
        <span className={tone.text}>Out-of-topic guardrail</span>
      </div>

      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-fg">
        {content}
      </p>

      {suggestions.length > 0 && typeof onPickSuggestion === "function" && (
        <div className="mt-3 border-t border-border pt-3">
          <p className="mb-2 text-xs font-medium text-fg-muted">Try an on-topic question:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onPickSuggestion(q)}
                className="rounded-md border border-border bg-surface-2 px-2.5 py-1.5 text-left text-xs text-fg hover:border-border-strong hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-3 flex justify-end border-t border-border pt-3">
        <Button asChild variant="secondary" size="sm" leftIcon={<Compass strokeWidth={1.5} />}>
          <Link to="/">Switch specialist</Link>
        </Button>
      </div>
    </div>
  );
}

export default OffTopicNotice;
