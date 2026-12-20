import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutAction } from "../actions/logout.action";

type LogoutButtonProps = {
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
};

export function LogoutButton({
  variant = "ghost",
  size = "default",
}: LogoutButtonProps) {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant={variant} size={size}>
        <LogOut className="mr-2 h-4 w-4" />
        Cerrar sesión
      </Button>
    </form>
  );
}
