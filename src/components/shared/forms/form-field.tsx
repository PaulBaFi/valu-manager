import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type FormFieldProps = {
  label: string;
  htmlFor: string;
  children: ReactNode;
  description?: string;
  error?: string;
  required?: boolean;
  className?: string;
};

export function FormField({
  label,
  htmlFor,
  children,
  description,
  error,
  required,
  className,
}: FormFieldProps) {
  return (
    <div data-slot="form-field" className={cn("min-w-0 space-y-2", className)}>
      <Label
        htmlFor={htmlFor}
        className="text-xs font-semibold text-ink-heading"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-danger-600">
            *
          </span>
        ) : null}
      </Label>
      {children}
      {error ? (
        <p
          id={`${htmlFor}-error`}
          role="alert"
          className="text-xs font-medium text-danger-600"
        >
          {error}
        </p>
      ) : description ? (
        <p id={`${htmlFor}-description`} className="text-xs text-ink-label">
          {description}
        </p>
      ) : null}
    </div>
  );
}
