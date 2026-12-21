"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Ban, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { manageUserStatusAction } from "../actions/manage-user-status.action";
import type { ManageUserStatusState } from "../types/user-status.types";

export interface UserStatusFeedback {
  id: string;
  userId: string;
  success: boolean;
  message: string;
}

interface UserStatusToggleProps {
  userId: string;
  isActive: boolean;
  className?: string;
  /** Eleva el resultado al sistema general (banner/toast) y cierra el dropdown si aplica. */
  onFeedback?: (feedback: UserStatusFeedback) => void;
  onSettled?: () => void;
}

const initialState: ManageUserStatusState = {
  success: false,
  message: "",
};

export function UserStatusToggle({
  userId,
  isActive,
  className,
  onFeedback,
  onSettled,
}: UserStatusToggleProps) {
  const router = useRouter();
  const lastNotifiedRef = useRef<string>("");

  const [state, formAction, isPending] = useActionState(
    manageUserStatusAction,
    initialState,
  );

  useEffect(() => {
    if (!state.message) return;

    const fingerprint = `${state.success}-${state.message}`;
    if (lastNotifiedRef.current === fingerprint) return;
    lastNotifiedRef.current = fingerprint;

    onFeedback?.({
      id: `${userId}-${Date.now()}`,
      userId,
      success: state.success,
      message: state.message,
    });

    if (state.success) {
      router.refresh();
    }

    onSettled?.();
  }, [state.success, state.message, userId, router, onFeedback, onSettled]);

  return (
    <form action={formAction} className="w-full">
      <input type="hidden" name="userId" value={userId} />
      <input
        type="hidden"
        name="operation"
        value={isActive ? "deactivate" : "activate"}
      />

      <Button
        type="submit"
        variant="ghost"
        size="sm"
        disabled={isPending}
        className={cn(
          "h-auto w-full justify-start gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
          isActive
            ? "text-danger-600 hover:bg-danger-50 hover:text-danger-600 focus-visible:bg-danger-50 focus-visible:text-danger-600 [&_svg]:text-danger-600"
            : "text-ink-heading hover:bg-surface-accent hover:text-ink-heading focus-visible:bg-surface-accent focus-visible:text-ink-heading [&_svg]:text-ink-label",
          className,
        )}
      >
        {isActive ? (
          <Ban className="size-4 shrink-0" />
        ) : (
          <CheckCircle2 className="size-4 shrink-0" />
        )}

        {isPending ? "Procesando..." : isActive ? "Desactivar" : "Activar"}
      </Button>
    </form>
  );
}
