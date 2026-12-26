import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type LoadingIndicatorProps = {
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  inline?: boolean;
};

const sizes = { sm: "size-3.5", md: "size-4", lg: "size-6" } as const;

export function LoadingIndicator({
  label = "Cargando...",
  size = "md",
  className,
  inline = false,
}: LoadingIndicatorProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      data-slot="loading-indicator"
      className={cn(
        "items-center gap-2 text-sm text-ink-body",
        inline ? "inline-flex" : "flex",
        className,
      )}
    >
      <LoaderCircle
        aria-hidden="true"
        className={cn("animate-spin text-primary-600", sizes[size])}
      />
      <span>{label}</span>
    </span>
  );
}
