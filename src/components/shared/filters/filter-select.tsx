"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type FilterOption = { value: string; label: string; disabled?: boolean };
export type FilterSelectProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: FilterOption[];
  placeholder?: string;
  ariaLabel: string;
  className?: string;
  triggerClassName?: string;
  disabled?: boolean;
  width?: "auto" | "sm" | "md" | "full";
};

const widths = {
  auto: "w-full sm:w-auto",
  sm: "w-full sm:w-36",
  md: "w-full sm:w-48",
  full: "w-full",
};

export function FilterSelect({
  value,
  onValueChange,
  options,
  placeholder = "Seleccionar",
  ariaLabel,
  className,
  triggerClassName,
  disabled,
  width = "md",
}: FilterSelectProps) {
  const selected = options.find((option) => option.value === value);
  return (
    <div className={cn(widths[width], className)} data-slot="filter-select">
      <Select
        value={value}
        onValueChange={(next) => onValueChange(next ?? "")}
        disabled={disabled}
      >
        <SelectTrigger
          aria-label={ariaLabel}
          className={cn("!h-10 w-full min-w-0 text-sm", triggerClassName)}
        >
          <SelectValue placeholder={placeholder}>
            {selected?.label ?? placeholder}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
