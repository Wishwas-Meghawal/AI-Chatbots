import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/IconButton";

/**
 * Accessible slide-over Drawer for mobile navigation and secondary panels.
 * @param {{ open: boolean, onOpenChange: (open: boolean) => void, side?: "left"|"right", title?: string, children: import("react").ReactNode, className?: string }} props
 */
export function Drawer({
  open,
  onOpenChange,
  side = "left",
  title = "Navigation",
  children,
  className,
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-drawer bg-black/65 transition-opacity duration-200 motion-reduce:transition-none" />
        <DialogPrimitive.Content
          aria-modal="true"
          className={cn(
            "fixed inset-y-0 z-drawer flex w-72 max-w-[85vw] flex-col border-border-strong bg-surface text-fg shadow-overlay focus:outline-none",
            side === "left" ? "left-0 border-r" : "right-0 border-l",
            className
          )}
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {title} panel
          </DialogPrimitive.Description>
          <div className="flex items-center justify-between border-b border-border px-4 py-3 md:hidden">
            <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
              {title}
            </span>
            <DialogPrimitive.Close asChild>
              <IconButton label={`Close ${title}`} icon={<X />} size="sm" tooltip={false} />
            </DialogPrimitive.Close>
          </div>
          <div className="flex-1 overflow-y-auto">{children}</div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export default Drawer;
