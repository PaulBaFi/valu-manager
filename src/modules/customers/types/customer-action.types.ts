export interface CustomerActionState {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
  customerId?: string;
}

export const initialCustomerActionState: CustomerActionState = {
  success: false,
  message: "",
};
