import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type FormSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
  columns?: 1 | 2 | 3;
  className?: string;
  contentClassName?: string;
};

const grids = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3",
} as const;

export function FormSection({
  title,
  description,
  children,
  columns = 2,
  className,
  contentClassName,
}: FormSectionProps) {
  return (
    <Card data-slot="form-section" className={cn("gap-0", className)}>
      <CardHeader className="border-b border-line-base">
        <CardTitle className="text-base text-ink-heading">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent
        className={cn(
          "grid gap-x-5 gap-y-5 py-5",
          grids[columns],
          contentClassName,
        )}
      >
        {children}
      </CardContent>
    </Card>
  );
}
