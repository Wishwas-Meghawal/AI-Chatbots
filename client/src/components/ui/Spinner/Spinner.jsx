import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

const sizeMap = {
  sm: "size-4",
  md: "size-6",
  lg: "size-8",
};

/**
 * Accessible status spinner.
 * @param {{ size?: "sm"|"md"|"lg", label?: string, className?: string }} props
 */
export const Spinner = forwardRef(function Spinner(
  { size = "md", label = "Loading", className, ...rest },
  ref
) {
  return (
    <span
      ref={ref}
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center justify-center text-fg-muted", className)}
      {...rest}
    >
      <Loader2
        className={cn("animate-spin motion-reduce:animate-none text-accent", sizeMap[size])}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
});

export default Spinner;
