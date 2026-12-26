"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type DataTablePaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  isPending?: boolean;
  className?: string;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
};

export function DataTablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  isPending = false,
  className,
  pageSizeOptions,
  onPageSizeChange,
}: DataTablePaginationProps) {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const from = total === 0 ? 0 : (currentPage - 1) * safePageSize + 1;
  const to = Math.min(currentPage * safePageSize, total);

  return (
    <nav
      aria-label="Paginación de resultados"
      data-slot="data-table-pagination"
      className={cn(
        "flex flex-col gap-3 border-t border-line-base pt-4 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <p className="text-xs tabular-nums text-ink-body" aria-live="polite">
        Mostrando{" "}
        <span className="font-semibold text-ink-heading">
          {from}–{to}
        </span>{" "}
        de <span className="font-semibold text-ink-heading">{total}</span>{" "}
        registros
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {pageSizeOptions && onPageSizeChange ? (
          <label className="flex items-center gap-2 text-xs text-ink-body">
            Filas
            <select
              aria-label="Registros por página"
              value={safePageSize}
              disabled={isPending}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              className="h-9 rounded-lg border border-line-base bg-surface-card px-2 text-xs text-ink-heading outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <span className="px-1 text-xs tabular-nums text-ink-body">
          Página {currentPage} de {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Página anterior"
          disabled={isPending || currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Página siguiente"
          disabled={isPending || currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </nav>
  );
}
