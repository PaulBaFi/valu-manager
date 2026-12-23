export interface CustomerAccountCandidate {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  emailConfirmedAt: string | null;
  createdAt: string;
}

export interface CustomerAccountLinkData {
  customer: {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    profile_id: string | null;
    is_active: boolean;
  };
  linkedAccount: CustomerAccountCandidate | null;
  availableAccounts: CustomerAccountCandidate[];
}

export interface CustomerAccountActionState {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

export const initialCustomerAccountActionState: CustomerAccountActionState = {
  success: false,
  message: "",
};
