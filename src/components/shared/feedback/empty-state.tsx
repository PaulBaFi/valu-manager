import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
};

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
  compact = false,
}: EmptyStateProps) {
  return (
    <section
      data-slot="empty-state"
      className={cn(
        "flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-line-base bg-surface-card px-5 text-center",
        compact ? "py-8" : "py-14",
        className,
      )}
    >
      <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-surface-accent text-ink-label">
        {icon ?? <Inbox className="size-5" />}
      </span>
      <h3 className="text-sm font-semibold text-ink-heading">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-md text-xs leading-relaxed text-ink-body">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}
