export type AdminUsersStatusFilter = "all" | "active" | "inactive";
export type AdminUsersEmailFilter = "all" | "verified" | "pending";

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  isActive: boolean;
  emailConfirmedAt: string | null;
  createdAt: string;
  roles: string[];
  roleCodes: string[];
}

export interface AdminRoleOption {
  code: string;
  name: string;
}

export interface AdminUsersFilters {
  search: string;
  role: string;
  status: AdminUsersStatusFilter;
  email: AdminUsersEmailFilter;
}

export interface AdminUsersResult {
  users: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  roleOptions: AdminRoleOption[];
  filters: AdminUsersFilters;
}
