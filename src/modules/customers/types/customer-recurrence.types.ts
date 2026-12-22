import type { Database } from "@/types/database.types";

export type Customer360 = Database["public"]["Views"]["vw_customer_360"]["Row"];

export interface GetRecurrentCustomersInput {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface RecurrentCustomersResult {
  customers: Customer360[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const RECURRENT_CUSTOMER_MIN_COMPLETED_APPOINTMENTS = 2;
