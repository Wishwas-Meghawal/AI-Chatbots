import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Accessible DataTable with sorting (aria-sort), pagination, keyboard-focusable rows, and mobile card view.
 * @param {{ columns: Array<{ key: string, label: string, sortable?: boolean, render?: (row: any) => import("react").ReactNode }>, data: Array<any>, sortable?: boolean, pageSize?: number, loading?: boolean, emptyState?: import("react").ReactNode, onRowClick?: (row: any) => void, caption?: string, className?: string }} props
 */
export function DataTable({
  columns = [],
  data = [],
  sortable = true,
  pageSize = 10,
  loading = false,
  emptyState,
  onRowClick,
  caption,
  className,
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [page, setPage] = useState(1);

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === bv) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp = typeof av === "number" && typeof bv === "number"
        ? av - bv
        : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedData = sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (colKey) => {
    if (sortKey === colKey) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(colKey);
      setSortDir("asc");
    }
    setPage(1);
  };

  if (loading) {
    return (
      <div className={cn("space-y-2 rounded-lg border border-border bg-surface p-4", className)}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={cn("rounded-lg border border-border bg-surface p-8 text-center text-sm text-fg-muted", className)}>
        {emptyState || "No records available."}
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {/* Desktop semantic table */}
      <div className="hidden overflow-x-auto rounded-lg border border-border bg-surface md:block">
        <table className="w-full border-collapse text-left text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-border bg-surface-2/60">
              {columns.map((col) => {
                const canSort = sortable && col.sortable !== false;
                const isSorted = sortKey === col.key;
                const ariaSort = !canSort
                  ? undefined
                  : isSorted
                  ? sortDir === "asc"
                    ? "ascending"
                    : "descending"
                  : "none";

                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort}
                    className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-fg-muted"
                  >
                    {canSort ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className="inline-flex items-center gap-1.5 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                      >
                        <span>{col.label}</span>
                        {isSorted ? (
                          sortDir === "asc" ? (
                            <ArrowUp className="size-3.5 text-accent" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="size-3.5 text-accent" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="size-3.5 opacity-45" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pagedData.map((row, rIdx) => {
              const clickable = typeof onRowClick === "function";
              return (
                <tr
                  key={row._id || row.id || rIdx}
                  tabIndex={clickable ? 0 : undefined}
                  onClick={() => onRowClick?.(row)}
                  onKeyDown={(e) => {
                    if (clickable && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      onRowClick(row);
                    }
                  }}
                  className={cn(
                    "transition-colors duration-100",
                    clickable &&
                      "cursor-pointer hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  )}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-fg">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked card list */}
      <div className="space-y-3 md:hidden" role="list">
        {pagedData.map((row, rIdx) => {
          const clickable = typeof onRowClick === "function";
          const inner = columns.map((col) => (
            <div key={col.key} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-xs font-medium text-fg-muted">{col.label}</span>
              <span className="text-right font-medium text-fg">
                {col.render ? col.render(row) : row[col.key]}
              </span>
            </div>
          ));

          return (
            <div key={row._id || row.id || rIdx} role="listitem">
              {clickable ? (
                <button
                  type="button"
                  onClick={() => onRowClick(row)}
                  className="w-full rounded-lg border border-border bg-surface p-4 text-left space-y-2 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {inner}
                </button>
              ) : (
                <div className="rounded-lg border border-border bg-surface p-4 space-y-2">
                  {inner}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-fg-muted">
          <span>
            Page {currentPage} of {totalPages} ({sortedData.length} items)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage <= 1}
              leftIcon={<ChevronLeft />}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages}
              rightIcon={<ChevronRight />}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
