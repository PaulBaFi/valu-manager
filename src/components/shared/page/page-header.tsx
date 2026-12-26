import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export type PageHeaderProps = {
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
  eyebrow?: string;
  className?: string;
};

export function PageHeader({
  title,
  description,
  backHref,
  backLabel = "Volver",
  actions,
  eyebrow,
  className,
}: PageHeaderProps) {
  return (
    <header data-slot="page-header" className={cn("space-y-3", className)}>
      {backHref ? (
        <Link
          href={backHref}
          className="inline-flex min-h-8 items-center gap-2 text-sm font-medium text-ink-body transition-colors hover:text-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {backLabel}
        </Link>
      ) : null}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 space-y-1">
          {eyebrow ? (
            <p className="text-xs font-semibold tracking-wide text-ink-label uppercase">{eyebrow}</p>
          ) : null}
          <h1 className="text-2xl font-bold tracking-tight text-ink-heading sm:text-3xl">{title}</h1>
          {description ? <p className="max-w-3xl text-sm leading-relaxed text-ink-body">{description}</p> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
