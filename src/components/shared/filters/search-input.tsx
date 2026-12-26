"use client";

import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  isPending?: boolean;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
};

export function SearchInput({
  value,
  onChange,
  placeholder = "Buscar...",
  ariaLabel = "Buscar registros",
  isPending = false,
  className,
  inputClassName,
  disabled = false,
}: SearchInputProps) {
  return (
    <div
      className={cn("relative min-w-0 flex-1", className)}
      data-slot="search-input"
    >
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-label"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-busy={isPending}
        disabled={disabled}
        className={cn("h-10 w-full pr-10 pl-10 sm:h-10", inputClassName)}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          disabled={disabled}
          aria-label="Limpiar búsqueda"
          className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-label transition-colors hover:bg-surface-accent hover:text-ink-heading disabled:pointer-events-none disabled:opacity-50"
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
