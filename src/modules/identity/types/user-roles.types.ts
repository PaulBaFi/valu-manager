export interface AvailableRole {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isSystem: boolean;
}

export interface UserRoleManagement {
  user: {
    id: string;
    firstName: string;
    lastName: string;
  };
  roles: AvailableRole[];
  assignedRoleIds: string[];
}

export interface ManageUserRoleState {
  success: boolean;
  message: string;
}
