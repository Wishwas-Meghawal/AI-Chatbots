import { forwardRef, useId } from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/cn";

/**
 * Accessible Radix switch control (Space to toggle, role="switch").
 * @param {{ checked?: boolean, onCheckedChange?: (checked: boolean) => void, label?: string, description?: string, disabled?: boolean, className?: string }} props
 */
export const Switch = forwardRef(function Switch(
  { checked = false, onCheckedChange, label, description, disabled = false, id: providedId, className, ...rest },
  ref
) {
  const autoId = useId();
  const id = providedId || autoId;

  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      {(label || description) && (
        <div className="flex flex-col">
          {label && (
            <label htmlFor={id} className="text-sm font-medium text-fg cursor-pointer">
              {label}
            </label>
          )}
          {description && <span className="text-xs text-fg-muted">{description}</span>}
        </div>
      )}
      <SwitchPrimitive.Root
        ref={ref}
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-border-strong p-0.5",
          "transition-colors duration-150 ease-out motion-reduce:transition-none",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
          "disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-accent border-accent" : "bg-surface-2"
        )}
        {...rest}
      >
        <SwitchPrimitive.Thumb
          className={cn(
            "pointer-events-none block size-4 rounded-full shadow-sm transition-transform duration-150 motion-reduce:transition-none",
            checked ? "translate-x-5 bg-accent-fg" : "translate-x-0 bg-fg-muted"
          )}
        />
      </SwitchPrimitive.Root>
    </div>
  );
});

export default Switch;
