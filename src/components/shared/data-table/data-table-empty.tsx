import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export type DataTableEmptyProps = {
  colSpan: number;
  title?: string;
  description?: string;
  className?: string;
};

export function DataTableEmpty({
  colSpan,
  title = "No se encontraron resultados",
  description = "Prueba modificando la búsqueda o los filtros.",
  className,
}: DataTableEmptyProps) {
  return (
    <tr data-slot="data-table-empty">
      <td colSpan={colSpan} className={cn("px-4 py-12 text-center", className)}>
        <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-full bg-surface-accent text-ink-label">
            <Inbox className="size-5" />
          </span>
          <p className="text-sm font-semibold text-ink-heading">{title}</p>
          <p className="text-xs text-ink-body">{description}</p>
        </div>
      </td>
    </tr>
  );
}
