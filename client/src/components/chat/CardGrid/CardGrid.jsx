import { cn } from "@/lib/cn";
import { EmptyState } from "@/components/layout/EmptyState";
import { Bot } from "lucide-react";

const gapClasses = {
  sm: "gap-4",
  md: "gap-6",
  lg: "gap-8",
};

/**
 * Semantic responsive list grid with built-in empty state support.
 * @param {{ items?: Array<any>, renderItem?: (item: any, index: number) => import("react").ReactNode, columnsClassName?: string, gap?: "sm"|"md"|"lg", emptyTitle?: string, emptyDescription?: string, children?: import("react").ReactNode, className?: string }} props
 */
export function CardGrid({
  items,
  renderItem,
  columnsClassName = "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
  gap = "md",
  emptyTitle = "Nothing to show",
  emptyDescription = "No items match your current view.",
  children,
  className,
}) {
  const hasItemsArray = Array.isArray(items);
  if (hasItemsArray && items.length === 0) {
    return (
      <EmptyState
        icon={<Bot strokeWidth={1.5} />}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div
      role="list"
      className={cn("grid", columnsClassName, gapClasses[gap], className)}
    >
      {hasItemsArray && typeof renderItem === "function"
        ? items.map((item, idx) => (
            <div key={item._id || item.id || item.slug || idx} role="listitem" className="flex flex-col [&>*]:flex-1">
              {renderItem(item, idx)}
            </div>
          ))
        : children}
    </div>
  );
}

export default CardGrid;
