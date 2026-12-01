import { forwardRef, useId, useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";

const sizeClasses = {
  sm: "h-8 text-sm px-3",
  md: "h-10 text-sm px-3.5",
  lg: "h-12 text-base px-4",
};

/**
 * Accessible form input field with label, hint, error icon/message, and optional password visibility toggle.
 * @typedef {Object} TextFieldProps
 * @property {string} [label]
 * @property {string} [hint]
 * @property {string} [error]
 * @property {import("react").ReactNode} [leftIcon]
 * @property {import("react").ReactNode} [rightSlot]
 * @property {"sm"|"md"|"lg"} [size="md"]
 * @property {string} [type="text"]
 */
export const TextField = forwardRef(function TextField(
  {
    label,
    hint,
    error,
    leftIcon,
    rightSlot,
    size = "md",
    type = "text",
    id: providedId,
    required = false,
    disabled = false,
    readOnly = false,
    className,
    inputClassName,
    ...rest
  },
  ref
) {
  const autoId = useId();
  const id = providedId || autoId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-medium uppercase tracking-wider text-fg-muted"
        >
          {label}
          {required && (
            <span className="ml-1 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span
            className="pointer-events-none absolute left-3 flex items-center text-fg-muted [&_svg]:size-4"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={id}
          type={resolvedType}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={error ? "true" : undefined}
          aria-required={required || undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full rounded-lg border bg-surface text-fg placeholder:text-fg-subtle",
            "transition-[border-color,background-color,box-shadow] duration-150 ease-out",
            "hover:border-border-strong",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg focus-visible:border-accent",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "read-only:bg-surface-2",
            error ? "border-danger focus-visible:ring-danger focus-visible:border-danger" : "border-border",
            sizeClasses[size],
            leftIcon && "pl-9",
            (isPassword || rightSlot) && "pr-10",
            inputClassName
          )}
          {...rest}
        />

        {isPassword && !rightSlot && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            disabled={disabled}
            className="absolute right-2 inline-flex size-7 items-center justify-center rounded-md text-fg-muted hover:text-fg hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
          </button>
        )}

        {rightSlot && (
          <div className="absolute right-2 flex items-center">{rightSlot}</div>
        )}
      </div>

      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1.5 text-xs text-danger">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      {!error && hint && (
        <p id={hintId} className="text-xs text-fg-muted">
          {hint}
        </p>
      )}
    </div>
  );
});

export default TextField;
