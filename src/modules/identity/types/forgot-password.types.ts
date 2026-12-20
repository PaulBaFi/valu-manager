export type ForgotPasswordState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export const initialForgotPasswordState: ForgotPasswordState = {
  success: false,
  message: "",
};
