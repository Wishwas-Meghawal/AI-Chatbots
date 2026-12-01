import { forwardRef } from "react";
import { cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Tooltip } from "@/components/ui/Tooltip";

const iconButtonStyles = cva(
  "inline-flex items-center justify-center shrink-0 select-none " +
    "transition-[background-color,color,border-color,transform] duration-150 ease-out " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent " +
    "focus-visible:ring-offset-2 focus-visible:ring-offset-bg " +
    "disabled:pointer-events-none disabled:opacity-50 " +
    "active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
  {
    variants: {
      variant: {
        ghost: "text-fg-muted hover:text-fg hover:bg-surface-2",
        secondary: "bg-surface-2 text-fg border border-border hover:bg-surface-3 hover:border-border-strong",
        primary: "bg-accent text-accent-fg hover:bg-accent-hover",
        danger: "text-fg-muted hover:text-danger hover:bg-danger/10",
      },
      size: {
        sm: "size-8 rounded-md [&_svg]:size-4",
        md: "size-10 rounded-lg [&_svg]:size-4",
        lg: "size-12 rounded-lg [&_svg]:size-5",
      },
    },
    defaultVariants: {
      variant: "ghost",
      size: "md",
    },
  }
);

/**
 * Square icon-only button enforcing an accessible aria-label and optional Tooltip.
 * @typedef {Object} IconButtonProps
 * @property {string} label - Required accessible label
 * @property {import("react").ReactNode} icon
 * @property {"ghost"|"secondary"|"primary"|"danger"} [variant="ghost"]
 * @property {"sm"|"md"|"lg"} [size="md"]
 * @property {boolean} [tooltip=true]
 * @property {boolean} [loading=false]
 * @property {boolean} [disabled=false]
 */
export const IconButton = forwardRef(function IconButton(
  {
    label,
    icon,
    variant,
    size,
    tooltip = true,
    loading = false,
    disabled = false,
    type = "button",
    className,
    ...rest
  },
  ref
) {
  const isDisabled = disabled || loading;

  const btn = (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      aria-busy={loading || undefined}
      disabled={isDisabled}
      className={cn(iconButtonStyles({ variant, size }), className)}
      {...rest}
    >
      {loading ? (
        <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
      ) : (
        <span className="inline-flex items-center justify-center" aria-hidden="true">
          {icon}
        </span>
      )}
    </button>
  );

  if (tooltip && label && !isDisabled) {
    return <Tooltip content={label}>{btn}</Tooltip>;
  }

  return btn;
});

export default IconButton;
