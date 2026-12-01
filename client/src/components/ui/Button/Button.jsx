import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 font-medium select-none " +
    "transition-[background-color,color,border-color,transform,filter] duration-150 ease-out " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent " +
    "focus-visible:ring-offset-2 focus-visible:ring-offset-bg " +
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 " +
    "active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
  {
    variants: {
      variant: {
        primary: "bg-accent text-accent-fg hover:bg-accent-hover",
        secondary: "bg-surface-2 text-fg border border-border hover:bg-surface-3 hover:border-border-strong",
        outline: "border border-border-strong text-fg bg-transparent hover:bg-surface-2",
        text: "text-fg-muted hover:text-fg hover:bg-surface-2",
        danger: "bg-danger text-white hover:brightness-110",
      },
      size: {
        sm: "h-8 px-3 text-sm rounded-md [&_svg]:size-4",
        md: "h-10 px-4 text-sm rounded-lg [&_svg]:size-4",
        lg: "h-12 px-6 text-base rounded-lg [&_svg]:size-5",
      },
      fullWidth: {
        true: "w-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

/**
 * Primary interactive button primitive supporting variants, loading lock, icons, and asChild composition.
 * @typedef {Object} ButtonProps
 * @property {"primary"|"secondary"|"outline"|"text"|"danger"} [variant="primary"]
 * @property {"sm"|"md"|"lg"} [size="md"]
 * @property {boolean} [loading=false]
 * @property {boolean} [disabled=false]
 * @property {import("react").ReactNode} [leftIcon]
 * @property {import("react").ReactNode} [rightIcon]
 * @property {boolean} [fullWidth=false]
 * @property {"button"|"submit"|"reset"} [type="button"]
 * @property {boolean} [asChild=false]
 */
export const Button = forwardRef(function Button(
  {
    variant,
    size,
    fullWidth,
    loading = false,
    disabled = false,
    leftIcon,
    rightIcon,
    asChild = false,
    className,
    children,
    type = "button",
    onClick,
    ...rest
  },
  ref
) {
  const isDisabled = disabled || loading;

  if (asChild) {
    return (
      <Slot
        ref={ref}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        className={cn(buttonStyles({ variant, size, fullWidth }), className)}
        onClick={(e) => {
          if (isDisabled) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
        }}
        {...rest}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-disabled={loading || disabled || undefined}
      aria-busy={loading || undefined}
      className={cn(buttonStyles({ variant, size, fullWidth }), className)}
      onClick={onClick}
      {...rest}
    >
      {loading ? (
        <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0" aria-hidden="true">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">{rightIcon}</span>
      )}
    </button>
  );
});

export default Button;
