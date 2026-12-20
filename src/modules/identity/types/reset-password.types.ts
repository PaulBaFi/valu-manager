export type ResetPasswordState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export const initialResetPasswordState: ResetPasswordState = {
  success: false,
  message: "",
};
