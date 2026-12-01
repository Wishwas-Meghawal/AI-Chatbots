import { useRef } from "react";
import { Star, ThumbsDown, ThumbsUp } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Accessible rating radiogroup with arrow-key navigation.
 * Default "thumbs" mode emits 'up' | 'down' | null (aligned with backend validation).
 * Optional "stars" mode emits 1..5 for feedback.rating scenarios.
 * @param {{ value?: "up"|"down"|number|null, onRate?: (val: any) => void, mode?: "thumbs"|"stars", disabled?: boolean, className?: string }} props
 */
export function RatingControl({
  value = null,
  onRate,
  mode = "thumbs",
  disabled = false,
  className,
}) {
  const refs = useRef([]);

  const items =
    mode === "stars"
      ? [1, 2, 3, 4, 5].map((n) => ({
          key: n,
          val: n,
          label: `Rating ${n}/5`,
          icon: Star,
          active: Number(value) >= n,
        }))
      : [
          {
            key: "up",
            val: "up",
            label: "Helpful response",
            icon: ThumbsUp,
            active: value === "up",
            activeClass: "text-success border-success/40 bg-success/10",
          },
          {
            key: "down",
            val: "down",
            label: "Not helpful response",
            icon: ThumbsDown,
            active: value === "down",
            activeClass: "text-danger border-danger/40 bg-danger/10",
          },
        ];

  const handleKeyDown = (e, idx) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (idx + 1) % items.length;
      refs.current[next]?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (idx - 1 + items.length) % items.length;
      refs.current[prev]?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Rate response"
      className={cn("inline-flex items-center gap-1", className)}
    >
      {items.map((item, idx) => {
        const Icon = item.icon;
        const isChecked = mode === "stars" ? Number(value) === item.val : item.active;
        return (
          <button
            key={item.key}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isChecked}
            aria-label={item.label}
            disabled={disabled}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onClick={() => {
              const nextVal = isChecked ? null : item.val;
              onRate?.(nextVal);
            }}
            className={cn(
              "inline-flex size-7 items-center justify-center rounded-md border border-transparent text-fg-muted",
              "transition-colors duration-150 motion-reduce:transition-none",
              "hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              "disabled:pointer-events-none disabled:opacity-40",
              item.active && (item.activeClass || "text-accent")
            )}
          >
            <Icon
              className={cn("size-3.5", mode === "stars" && item.active && "fill-current")}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}

export default RatingControl;
