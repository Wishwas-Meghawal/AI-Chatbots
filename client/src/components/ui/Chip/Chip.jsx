import { forwardRef } from "react";
import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { BOT_TONE_CLASSES } from "@/lib/constants";

const chipStyles = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium " +
    "transition-[background-color,border-color,color] duration-150 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        neutral: "bg-surface-2 text-fg-muted border-border",
        accent: "bg-accent/15 text-accent border-accent/35",
        bot: "bg-surface-2 text-fg border-border",
        status: "bg-surface-2 text-fg border-border",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

const statusToneClasses = {
  success: "bg-success/10 text-success border-success/35",
  warning: "bg-warning/10 text-warning border-warning/35",
  danger: "bg-danger/10 text-danger border-danger/35",
  info: "bg-info/10 text-info border-info/35",
};

/**
 * Compact badge/tag primitive with optional bot/status tones and keyboard-removable support.
 * @param {{ variant?: "neutral"|"accent"|"bot"|"status", tone?: string, removable?: boolean, onRemove?: () => void, icon?: import("react").ReactNode, children: import("react").ReactNode, className?: string }} props
 */
export const Chip = forwardRef(function Chip(
  {
    variant = "neutral",
    tone,
    removable = false,
    onRemove,
    icon,
    children,
    className,
    ...rest
  },
  ref
) {
  let toneClass = "";
  if (variant === "bot" && tone && BOT_TONE_CLASSES[tone]) {
    const b = BOT_TONE_CLASSES[tone];
    toneClass = `${b.bgSoft} ${b.text} ${b.border}`;
  } else if (variant === "status" && tone && statusToneClasses[tone]) {
    toneClass = statusToneClasses[tone];
  }

  const labelText = typeof children === "string" ? children : "item";

  const handleButtonKeyDown = (e) => {
    if (removable && typeof onRemove === "function" && (e.key === "Backspace" || e.key === "Delete")) {
      e.preventDefault();
      onRemove();
    }
  };

  return (
    <span
      ref={ref}
      className={cn(
        chipStyles({ variant }),
        toneClass,
        removable && "pr-1.5",
        className
      )}
      {...rest}
    >
      {icon && (
        <span className="inline-flex shrink-0 [&_svg]:size-3" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
      {removable && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          onKeyDown={handleButtonKeyDown}
          aria-label={`Remove: ${labelText}`}
          className="ml-0.5 inline-flex size-4 items-center justify-center rounded-full hover:bg-surface-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </span>
  );
});

export default Chip;
