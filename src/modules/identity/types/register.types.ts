export type RegisterState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};

export const initialRegisterState: RegisterState = {
  success: false,
  message: "",
};
