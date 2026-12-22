export interface CustomerNoteActionState {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

export const initialCustomerNoteActionState: CustomerNoteActionState = {
  success: false,
  message: "",
};

export interface CustomerNoteItem {
  id: string;
  note: string;
  created_at: string | null;
  author_name: string;
}
