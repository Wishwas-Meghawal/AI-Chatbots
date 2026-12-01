import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/cn";

export function TooltipProvider({ children, delayDuration = 300 }) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      {children}
    </TooltipPrimitive.Provider>
  );
}

/**
 * Accessible Radix tooltip opening on hover and focus; closes on Esc.
 * @param {{ content: import("react").ReactNode, side?: "top"|"right"|"bottom"|"left", delayDuration?: number, children: import("react").ReactNode, className?: string }} props
 */
export function Tooltip({ content, side = "top", delayDuration = 300, children, className }) {
  if (!content) return children;

  return (
    <TooltipPrimitive.Root delayDuration={delayDuration}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          className={cn(
            "z-tooltip select-none rounded-md border border-border-strong bg-surface-3 px-2.5 py-1.5 text-xs font-medium text-fg shadow-overlay",
            "motion-reduce:animate-none",
            className
          )}
        >
          {content}
          <TooltipPrimitive.Arrow className="fill-surface-3" />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export default Tooltip;
