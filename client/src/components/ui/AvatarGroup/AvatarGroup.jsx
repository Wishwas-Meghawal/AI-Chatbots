import { Children, cloneElement, forwardRef, isValidElement } from "react";
import { cn } from "@/lib/cn";

/**
 * Displays overlapping avatars capped by `max` with an overflow `+N` indicator.
 * @param {{ max?: number, size?: "xs"|"sm"|"md"|"lg"|"xl", label?: string, children: import("react").ReactNode, className?: string }} props
 */
export const AvatarGroup = forwardRef(function AvatarGroup(
  { max = 4, size = "sm", label = "Group of avatars", children, className, ...rest },
  ref
) {
  const items = Children.toArray(children).filter(isValidElement);
  const visible = items.slice(0, max);
  const overflow = items.length - visible.length;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cn("inline-flex items-center -space-x-2", className)}
      {...rest}
    >
      {visible.map((child, idx) =>
        cloneElement(child, {
          key: child.key || idx,
          size: child.props.size || size,
          className: cn("ring-2 ring-bg", child.props.className),
        })
      )}
      {overflow > 0 && (
        <span
          className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-surface-3 text-xs font-semibold text-fg ring-2 ring-bg"
          aria-label={`${overflow} more`}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
});

export default AvatarGroup;
