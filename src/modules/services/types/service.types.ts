import type { Database } from "@/types/database.types";

export type Service = Database["public"]["Tables"]["services"]["Row"];
export type ServiceCategory =
  Database["public"]["Tables"]["service_categories"]["Row"];
export type ServicePricingType = "fixed" | "variable";

export interface ServiceSpecialistOption {
  id: string;
  first_name: string;
  last_name: string;
}

export interface ServiceListItem extends Service {
  categoryName: string;
  specialists: ServiceSpecialistOption[];
}

export interface ServiceFormOptions {
  categories: Pick<ServiceCategory, "id" | "name">[];
  specialists: ServiceSpecialistOption[];
}

export interface ServiceFormState {
  success: boolean;
  message: string;
  serviceId?: string;
  errors?: Record<string, string[]>;
}

export interface CategoryFormState {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

export const initialServiceFormState: ServiceFormState = {
  success: false,
  message: "",
};

export const initialCategoryFormState: CategoryFormState = {
  success: false,
  message: "",
};
