import type { Database } from "@/types/database.types";

export type Customer = Database["public"]["Tables"]["customers"]["Row"];

export type CustomerStatusFilter = "all" | "active" | "inactive";

export interface GetCustomersInput {
  search?: string;
  status?: CustomerStatusFilter;
  page?: number;
  pageSize?: number;
}

export interface CustomersResult {
  customers: Customer[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
