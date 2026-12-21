export type UpdateProfileState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export const initialUpdateProfileState: UpdateProfileState = {
  success: false,
  message: "",
};
