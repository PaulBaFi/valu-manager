"use client";

import { useMemo, useState } from "react";

export type UsePaginationOptions = { initialPage?: number; initialPageSize?: number };

/** Client-side pagination for small, already-loaded collections. Server lists should paginate in the service layer. */
export function usePagination<T>(items: T[], { initialPage = 1, initialPageSize = 10 }: UsePaginationOptions = {}) {
  const [page, setPageState] = useState(Math.max(1, initialPage));
  const [pageSize, setPageSizeState] = useState(Math.max(1, initialPageSize));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = useMemo(() => items.slice((currentPage - 1) * pageSize, currentPage * pageSize), [items, currentPage, pageSize]);
  const setPage = (nextPage: number) => setPageState(Math.min(Math.max(1, nextPage), totalPages));
  const setPageSize = (nextSize: number) => { setPageSizeState(Math.max(1, nextSize)); setPageState(1); };
  return { page: currentPage, pageSize, total, totalPages, pageItems, setPage, setPageSize, startIndex: total === 0 ? 0 : (currentPage - 1) * pageSize + 1, endIndex: Math.min(currentPage * pageSize, total) };
}
