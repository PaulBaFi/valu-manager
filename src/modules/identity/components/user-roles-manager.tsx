"use client";

import { useActionState } from "react";
import { Shield, ShieldMinus, ShieldPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import { manageUserRoleAction } from "../actions/manage-user-role.action";
import type {
  AvailableRole,
  ManageUserRoleState,
} from "../types/user-roles.types";

interface UserRolesManagerProps {
  userId: string;
  roles: AvailableRole[];
  assignedRoleIds: string[];
}

const initialState: ManageUserRoleState = {
  success: false,
  message: "",
};

export function UserRolesManager({
  userId,
  roles,
  assignedRoleIds,
}: UserRolesManagerProps) {
  const [state, formAction, isPending] = useActionState(
    manageUserRoleAction,
    initialState,
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-4">
          {state.message && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border p-3 text-sm font-medium ${
                state.success
                  ? "border-success-400 bg-success-50 text-success-600"
                  : "border-danger-400 bg-danger-50 text-danger-600"
              }`}
            >
              {state.message}
            </div>
          )}

          {roles.length === 0 ? (
            <p className="text-sm text-ink-label">No hay roles disponibles.</p>
          ) : (
            <div className="divide-y divide-line-base/70 overflow-hidden rounded-xl border border-line-base bg-surface-card">
              {roles.map((role) => {
                const isAssigned = assignedRoleIds.includes(role.id);

                return (
                  <div
                    key={role.id}
                    className="flex flex-col gap-3 p-4 transition-colors hover:bg-surface-base/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-accent ring-1 ring-line-base">
                        <Shield className="size-4 text-ink-label" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-ink-heading">
                            {role.name}
                          </p>
                          {role.code && (
                            <Badge variant="secondary">{role.code}</Badge>
                          )}
                        </div>

                        {role.description && (
                          <p className="text-sm text-ink-body">
                            {role.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <form action={formAction}>
                      <input type="hidden" name="userId" value={userId} />
                      <input type="hidden" name="roleId" value={role.id} />
                      <input
                        type="hidden"
                        name="operation"
                        value={isAssigned ? "revoke" : "assign"}
                      />

                      {isAssigned ? (
                        <Button
                          type="submit"
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          className="border-danger-400/70 text-danger-600 hover:bg-danger-50 hover:text-danger-600"
                        >
                          <ShieldMinus className="mr-2 size-4" />
                          Retirar rol
                        </Button>
                      ) : (
                        <Button type="submit" size="sm" disabled={isPending}>
                          <ShieldPlus className="mr-2 size-4" />
                          Asignar rol
                        </Button>
                      )}
                    </form>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
