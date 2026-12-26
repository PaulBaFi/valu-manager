"use client";

import { useEffect, useState } from "react";

/** Returns the latest value after it has remained unchanged for delayMs. */
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedValue(value), Math.max(0, delayMs));
    return () => window.clearTimeout(timeoutId);
  }, [value, delayMs]);
  return debouncedValue;
}
