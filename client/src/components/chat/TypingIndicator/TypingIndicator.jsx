import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

/**
 * Three-dot typing indicator with staggered wave animation honoring prefers-reduced-motion.
 * @param {{ botName?: string, className?: string }} props
 */
export function TypingIndicator({ botName = "Assistant", className }) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      role="status"
      aria-label={`${botName} is typing`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2.5",
        className
      )}
    >
      {[0, 1, 2].map((idx) => (
        <motion.span
          key={idx}
          aria-hidden="true"
          className="size-1.5 rounded-full bg-fg-muted"
          animate={
            prefersReduced
              ? { opacity: 0.7 }
              : { y: [0, -4, 0], opacity: [0.4, 1, 0.4] }
          }
          transition={
            prefersReduced
              ? undefined
              : {
                  duration: 0.9,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: idx * 0.16,
                }
          }
        />
      ))}
      <span className="sr-only">{botName} is typing</span>
    </div>
  );
}

export default TypingIndicator;
