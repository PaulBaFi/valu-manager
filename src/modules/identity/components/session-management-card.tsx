import { Monitor, ShieldCheck, Smartphone } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  logoutAllSessionsAction,
  logoutOtherSessionsAction,
} from "../actions/session.action";

export function SessionManagementCard() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5" />
          <CardTitle>Seguridad y sesiones</CardTitle>
        </div>

        <CardDescription>
          Administra el acceso de tu cuenta desde otros dispositivos.
        </CardDescription>
      </CardHeader>

      <hr />

      <CardContent className="space-y-6">
        <div className="flex items-start gap-3">
          <Monitor className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />

          <div className="space-y-1">
            <p className="font-medium">Sesión actual</p>
            <p className="text-sm text-muted-foreground">
              Tu sesión actual permanecerá abierta mientras no cierres sesión o
              expire según la configuración de seguridad.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Smartphone className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />

          <div className="space-y-1">
            <p className="font-medium">Otras sesiones</p>
            <p className="text-sm text-muted-foreground">
              Cierra las sesiones de otros navegadores y dispositivos sin
              desconectar este dispositivo.
            </p>

            <form action={logoutOtherSessionsAction} className="pt-2">
              <Button type="submit" variant="outline">
                Cerrar otras sesiones
              </Button>
            </form>
          </div>
        </div>

        <div className="border-t pt-5">
          <p className="font-medium">Cerrar todos los dispositivos</p>

          <p className="mt-1 text-sm text-muted-foreground">
            Finaliza todas las sesiones de tu cuenta, incluida la sesión actual.
          </p>

          <form action={logoutAllSessionsAction} className="mt-3">
            <Button type="submit" variant="destructive">
              Cerrar todas las sesiones
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
