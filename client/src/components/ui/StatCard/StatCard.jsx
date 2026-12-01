import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Metric summary card for dashboards and analytics.
 * @param {{ label: string, value: string|number, delta?: string, trend?: "up"|"down"|"neutral", icon?: import("react").ReactNode, className?: string }} props
 */
export function StatCard({ label, value, delta, trend = "neutral", icon, className }) {
  return (
    <div className={cn("rounded-lg border border-border bg-surface p-5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-fg-muted">
          {label}
        </span>
        {icon && (
          <span className="inline-flex size-8 items-center justify-center rounded-md bg-surface-2 text-fg-muted [&_svg]:size-4" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="font-display text-2xl font-semibold tracking-tight text-fg tabular-nums">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-medium",
              trend === "up" && "text-success",
              trend === "down" && "text-danger",
              trend === "neutral" && "text-fg-muted"
            )}
          >
            {trend === "up" && <TrendingUp className="size-3.5" aria-hidden="true" />}
            {trend === "down" && <TrendingDown className="size-3.5" aria-hidden="true" />}
            <span>{delta}</span>
          </span>
        )}
      </div>
    </div>
  );
}

export default StatCard;
