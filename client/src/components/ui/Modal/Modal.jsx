import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/IconButton";

const sizeClasses = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
};

/**
 * Accessible Radix modal dialog with required title, optional description/footer, focus trap, and Esc dismissal.
 * @param {{ open: boolean, onOpenChange: (open: boolean) => void, title: string, description?: string, size?: "sm"|"md"|"lg", footer?: import("react").ReactNode, children?: import("react").ReactNode, className?: string }} props
 */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  size = "md",
  footer,
  children,
  className,
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-modal bg-black/65 backdrop-blur-xs transition-opacity duration-200 motion-reduce:transition-none" />
        <DialogPrimitive.Content
          aria-modal="true"
          className={cn(
            "fixed left-1/2 top-1/2 z-modal w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2",
            "rounded-lg border border-border-strong bg-surface-3 p-6 text-fg shadow-overlay",
            "focus:outline-none",
            sizeClasses[size],
            className
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogPrimitive.Title className="font-display text-lg font-semibold text-fg">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="mt-1.5 text-sm text-fg-muted leading-relaxed">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close asChild>
              <IconButton label="Close dialog" icon={<X />} size="sm" tooltip={false} />
            </DialogPrimitive.Close>
          </div>

          {children && <div className="mt-4">{children}</div>}

          {footer && (
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export default Modal;
