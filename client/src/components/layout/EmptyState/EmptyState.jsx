import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";

/**
 * Structured empty or error placeholder with icon, copy, and single primary action.
 * @param {{ icon?: import("react").ReactNode, title: string, description?: string, actionLabel?: string, onAction?: () => void, action?: import("react").ReactNode, children?: import("react").ReactNode, className?: string }} props
 */
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  action,
  children,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-12 text-center",
        className
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="mb-4 flex size-12 items-center justify-center rounded-lg border border-border bg-surface-2 text-fg-muted [&_svg]:size-6"
        >
          {icon}
        </div>
      )}
      <h2 className="font-display text-lg font-semibold text-fg">{title}</h2>
      {description && (
        <p className="mt-1.5 max-w-md text-sm text-fg-muted leading-relaxed">
          {description}
        </p>
      )}
      {children && <div className="mt-5 w-full">{children}</div>}
      {(action || (actionLabel && onAction)) && (
        <div className="mt-6">
          {action || (
            <Button variant="primary" size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
