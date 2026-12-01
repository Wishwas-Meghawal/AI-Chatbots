import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { forwardRef } from "react";
import { cn } from "@/lib/cn";

export const Menu = DropdownMenuPrimitive.Root;
export const MenuTrigger = DropdownMenuPrimitive.Trigger;

export const MenuContent = forwardRef(function MenuContent(
  { className, sideOffset = 6, align = "end", ...rest },
  ref
) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        align={align}
        className={cn(
          "z-dropdown min-w-[12rem] rounded-lg border border-border-strong bg-surface-3 p-1.5 text-fg shadow-overlay",
          className
        )}
        {...rest}
      />
    </DropdownMenuPrimitive.Portal>
  );
});

export const MenuItem = forwardRef(function MenuItem(
  { className, danger = false, icon, children, ...rest },
  ref
) {
  return (
    <DropdownMenuPrimitive.Item
      ref={ref}
      className={cn(
        "relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2.5 py-2 text-sm outline-none transition-colors duration-100",
        danger
          ? "text-danger data-[highlighted]:bg-danger/10"
          : "text-fg data-[highlighted]:bg-surface-2",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...rest}
    >
      {icon && (
        <span className="inline-flex shrink-0 text-fg-muted [&_svg]:size-4" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="flex-1 truncate">{children}</span>
    </DropdownMenuPrimitive.Item>
  );
});

export function MenuSeparator({ className }) {
  return <DropdownMenuPrimitive.Separator className={cn("my-1 h-px bg-border", className)} />;
}

export function MenuLabel({ className, children }) {
  return (
    <DropdownMenuPrimitive.Label className={cn("px-2.5 py-1.5 text-xs text-fg-muted", className)}>
      {children}
    </DropdownMenuPrimitive.Label>
  );
}
