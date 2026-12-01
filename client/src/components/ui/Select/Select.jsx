import { forwardRef, useId, useMemo, useState } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Accessible Radix Select / Dropdown supporting optional search filtering.
 * @param {{ options: Array<{ value: string, label: string, description?: string }>, value?: string, onChange?: (value: string) => void, placeholder?: string, searchable?: boolean, label?: string, disabled?: boolean, className?: string }} props
 */
export const Select = forwardRef(function Select(
  {
    options = [],
    value,
    onChange,
    placeholder = "Select option...",
    searchable = false,
    label,
    disabled = false,
    id: providedId,
    className,
  },
  ref
) {
  const autoId = useId();
  const id = providedId || autoId;
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!searchable || !query.trim()) return options;
    const q = query.toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, searchable, query]);

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-xs font-medium uppercase tracking-wider text-fg-muted">
          {label}
        </label>
      )}
      <SelectPrimitive.Root
        value={value}
        onValueChange={(val) => {
          onChange?.(val);
          setQuery("");
        }}
        disabled={disabled}
      >
        <SelectPrimitive.Trigger
          ref={ref}
          id={id}
          aria-label={label || placeholder}
          className={cn(
            "inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3.5 text-sm text-fg",
            "hover:border-border-strong transition-colors duration-150 motion-reduce:transition-none",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
            "disabled:cursor-not-allowed disabled:opacity-50"
          )}
        >
          <SelectPrimitive.Value placeholder={<span className="text-fg-subtle">{placeholder}</span>} />
          <SelectPrimitive.Icon>
            <ChevronDown className="size-4 text-fg-muted" aria-hidden="true" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="z-dropdown max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-lg border border-border-strong bg-surface-3 text-fg shadow-overlay"
          >
            {searchable && (
              <div className="flex items-center gap-2 border-b border-border px-2.5 py-2">
                <Search className="size-3.5 text-fg-muted" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.stopPropagation()}
                  placeholder="Filter..."
                  aria-label="Filter options"
                  className="w-full bg-transparent text-xs text-fg placeholder:text-fg-subtle focus:outline-none"
                />
              </div>
            )}
            <SelectPrimitive.Viewport className="p-1">
              {filtered.length === 0 ? (
                <div className="px-3 py-2 text-xs text-fg-muted">No matching options</div>
              ) : (
                filtered.map((opt) => (
                  <SelectPrimitive.Item
                    key={opt.value}
                    value={opt.value}
                    className={cn(
                      "relative flex cursor-pointer select-none items-center justify-between rounded-md px-3 py-2 text-sm text-fg outline-none",
                      "data-[highlighted]:bg-surface-2 data-[state=checked]:text-accent"
                    )}
                  >
                    <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator>
                      <Check className="size-3.5 text-accent" aria-hidden="true" />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))
              )}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  );
});

export default Select;
