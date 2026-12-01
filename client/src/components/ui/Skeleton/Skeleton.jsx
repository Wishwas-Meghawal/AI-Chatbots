import { forwardRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Skeleton placeholder with reduced-motion-safe shimmer.
 */
export const Skeleton = forwardRef(function Skeleton({ className, ...rest }, ref) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("skeleton-shimmer rounded-md bg-surface-2", className)}
      {...rest}
    />
  );
});

export default Skeleton;
