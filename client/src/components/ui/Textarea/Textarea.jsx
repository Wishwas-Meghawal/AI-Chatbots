import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Auto-growing multiline textarea that supports Enter to submit and Shift+Enter for newlines.
 * @param {{ minRows?: number, maxRows?: number, onSubmitShortcut?: () => void, value?: string, onChange?: Function, onKeyDown?: Function, className?: string }} props
 */
export const Textarea = forwardRef(function Textarea(
  {
    minRows = 1,
    maxRows = 8,
    onSubmitShortcut,
    value,
    onChange,
    onKeyDown,
    className,
    disabled = false,
    ...rest
  },
  ref
) {
  const innerRef = useRef(null);
  useImperativeHandle(ref, () => innerRef.current);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = "auto";
    const lineHeight = 22;
    const minH = minRows * lineHeight + 16;
    const maxH = maxRows * lineHeight + 16;
    const nextH = Math.min(Math.max(el.scrollHeight, minH), maxH);
    el.style.height = `${nextH}px`;
    el.style.overflowY = el.scrollHeight > maxH ? "auto" : "hidden";
  }, [value, minRows, maxRows]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (typeof onSubmitShortcut === "function") {
        e.preventDefault();
        onSubmitShortcut();
      }
    }
    onKeyDown?.(e);
  };

  return (
    <textarea
      ref={innerRef}
      rows={minRows}
      value={value}
      disabled={disabled}
      onChange={onChange}
      onKeyDown={handleKeyDown}
      className={cn(
        "w-full resize-none bg-transparent text-sm leading-relaxed text-fg placeholder:text-fg-subtle",
        "focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...rest}
    />
  );
});

export default Textarea;
