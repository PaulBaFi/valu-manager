import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type DataTableLoadingProps = {
  rows?: number;
  columns?: number;
  className?: string;
};

export function DataTableLoading({
  rows = 5,
  columns = 4,
  className,
}: DataTableLoadingProps) {
  return (
    <div
      role="status"
      aria-label="Cargando resultados"
      aria-live="polite"
      data-slot="data-table-loading"
      className={cn("space-y-3", className)}
    >
      <span className="sr-only">Cargando resultados...</span>
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="grid gap-3"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton key={column} className="h-10 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}
