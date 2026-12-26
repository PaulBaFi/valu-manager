"use client";

import { useMemo, useState } from "react";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

export type UseImmediateSearchOptions<T> = {
  items: T[];
  getSearchText: (item: T) => string;
  initialValue?: string;
  delayMs?: number;
  normalize?: (value: string) => string;
};

/** Local immediate input + debounced query for filtering already-loaded, bounded collections. */
export function useImmediateSearch<T>({ items, getSearchText, initialValue = "", delayMs = 200, normalize = (value) => value.trim().toLocaleLowerCase() }: UseImmediateSearchOptions<T>) {
  const [value, setValue] = useState(initialValue);
  const debouncedValue = useDebouncedValue(value, delayMs);
  const normalizedQuery = normalize(debouncedValue);
  const results = useMemo(() => {
    if (!normalizedQuery) return items;
    return items.filter((item) => normalize(getSearchText(item)).includes(normalizedQuery));
  }, [items, getSearchText, normalize, normalizedQuery]);
  return {
    value,
    setValue,
    query: debouncedValue,
    results,
    isDebouncing: value !== debouncedValue,
    clear: () => setValue(""),
  };
}
