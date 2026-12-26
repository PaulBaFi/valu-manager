import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ListToolbarProps = {
  search: ReactNode;
  filters?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

export function ListToolbar({
  search,
  filters,
  actions,
  className,
}: ListToolbarProps) {
  return (
    <div
      data-slot="list-toolbar"
      className={cn(
        "flex w-full flex-col gap-2.5 sm:flex-row sm:items-center",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1">{search}</div>
      {filters ? (
        <div className="flex min-w-0 flex-wrap items-center gap-2 [&>*]:min-w-0">
          {filters}
        </div>
      ) : null}
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
