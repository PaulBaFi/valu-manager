import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type PageContainerProps = HTMLAttributes<HTMLDivElement> & {
  /** Use full width for dense dashboards or data-heavy pages. */
  size?: "default" | "wide" | "full";
};

const sizes = {
  default: "max-w-5xl",
  wide: "max-w-7xl",
  full: "max-w-none",
} as const;

export function PageContainer({
  className,
  size = "wide",
  ...props
}: PageContainerProps) {
  return (
    <main
      data-slot="page-container"
      className={cn("mx-auto w-full space-y-6", sizes[size], className)}
      {...props}
    />
  );
}
