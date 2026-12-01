import { forwardRef, useId } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Accessible custom-styled native checkbox with visible label and keyboard support.
 * @param {{ checked?: boolean, onCheckedChange?: (checked: boolean) => void, label?: string, disabled?: boolean, className?: string }} props
 */
export const Checkbox = forwardRef(function Checkbox(
  { checked = false, onCheckedChange, onChange, label, disabled = false, id: providedId, className, ...rest },
  ref
) {
  const autoId = useId();
  const id = providedId || autoId;

  return (
    <label
      htmlFor={id}
      className={cn(
        "inline-flex items-center gap-2.5 select-none text-sm text-fg",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className
      )}
    >
      <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => {
            onCheckedChange?.(e.target.checked);
            onChange?.(e);
          }}
          className="peer sr-only"
          {...rest}
        />
        <span
          aria-hidden="true"
          className={cn(
            "flex size-4 items-center justify-center rounded border transition-colors duration-150 motion-reduce:transition-none",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-bg",
            checked
              ? "border-accent bg-accent text-accent-fg"
              : "border-border-strong bg-surface hover:border-fg-muted"
          )}
        >
          {checked && <Check className="size-3 stroke-[2.5]" />}
        </span>
      </span>
      {label && <span>{label}</span>}
    </label>
  );
});

export default Checkbox;
