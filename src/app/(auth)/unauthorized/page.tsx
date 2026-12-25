import Link from "next/link";
import { ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-base p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-danger-50">
            <ShieldAlert className="size-7 text-danger-600" />
          </div>

          <CardTitle>Acceso no autorizado</CardTitle>

          <CardDescription>
            No tienes los permisos necesarios para acceder a esta sección. Si
            consideras que se trata de un error, comunícate con el
            administrador.
          </CardDescription>
        </CardHeader>

        <CardContent />

        <CardFooter className="justify-center">
          <Button>
            <Link href="/login">Volver al inicio de sesión</Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
