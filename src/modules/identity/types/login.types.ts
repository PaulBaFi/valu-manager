export type LoginState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export const initialLoginState: LoginState = {
  success: false,
  message: "",
};
