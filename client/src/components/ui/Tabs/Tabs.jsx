import * as TabsPrimitive from "@radix-ui/react-tabs";
import { forwardRef } from "react";
import { cn } from "@/lib/cn";

export const Tabs = TabsPrimitive.Root;

export const TabsList = forwardRef(function TabsList({ className, ...rest }, ref) {
  return (
    <TabsPrimitive.List
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1 rounded-lg border border-border bg-surface p-1",
        className
      )}
      {...rest}
    />
  );
});

export const TabsTrigger = forwardRef(function TabsTrigger({ className, ...rest }, ref) {
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium text-fg-muted",
        "transition-colors duration-150 motion-reduce:transition-none",
        "hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        "data-[state=active]:bg-surface-2 data-[state=active]:text-fg",
        className
      )}
      {...rest}
    />
  );
});

export const TabsContent = forwardRef(function TabsContent({ className, ...rest }, ref) {
  return (
    <TabsPrimitive.Content
      ref={ref}
      className={cn(
        "mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg",
        className
      )}
      {...rest}
    />
  );
});
