import type * as React from "react";
import { LogOut } from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { logoutAction } from "../actions/logout.action";

type LogoutButtonProps = {
  variant?:
    | "default"
    | "outline"
    | "ghost"
    | "secondary"
    | "destructive"
    | "link";
  size?:
    | "default"
    | "xs"
    | "sm"
    | "lg"
    | "icon"
    | "icon-xs"
    | "icon-sm"
    | "icon-lg";
  className?: string;
  children?: React.ReactNode;
};

export function LogoutButton({
  variant = "ghost",
  size = "default",
  className,
  children,
}: LogoutButtonProps) {
  return (
    <form action={logoutAction} className="w-full">
      <Button
        type="submit"
        variant={variant}
        size={size}
        className={cn("w-full", className)}
      >
        {children ?? (
          <>
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar sesión
          </>
        )}
      </Button>
    </form>
  );
}
