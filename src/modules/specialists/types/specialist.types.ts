import type { Database } from "@/types/database.types";

export type Specialist = Database["public"]["Tables"]["specialists"]["Row"];
export type SpecialistSchedule =
  Database["public"]["Tables"]["specialist_schedules"]["Row"];
export type ScheduleException =
  Database["public"]["Tables"]["schedule_exceptions"]["Row"];
export type EmploymentType = "employee" | "independent";

export interface SpecialistListItem extends Specialist {
  specialties: string[];
  services: string[];
  completedSessions: number;
}

export interface SpecialistOptions {
  specialties: Array<{ id: string; name: string }>;
  services: Array<{ id: string; name: string }>;
}

export interface SpecialistFormState {
  success: boolean;
  message: string;
  specialistId?: string;
  errors?: Record<string, string[]>;
}

export const initialSpecialistFormState: SpecialistFormState = {
  success: false,
  message: "",
};
