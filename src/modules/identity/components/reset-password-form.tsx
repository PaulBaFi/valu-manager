"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, LockKeyhole } from "lucide-react";

import { resetPasswordAction } from "../actions/reset-password.action";
import { initialResetPasswordState } from "../types/reset-password.types";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    resetPasswordAction,
    initialResetPasswordState,
  );

  return (
    <Card className="w-full">
      <CardHeader className="gap-2">
        <CardTitle className="text-2xl font-bold sm:text-3xl">
          Restablecer contraseña
        </CardTitle>
        <CardDescription className="text-base">
          Crea una nueva contraseña para tu cuenta.
        </CardDescription>
      </CardHeader>

      <hr />

      <CardContent>
        <form action={formAction} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="password">Nueva contraseña</Label>

            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
              required
              minLength={8}
              disabled={isPending || state.success}
            />

            {state.errors?.password?.map((error) => (
              <p key={error} className="text-sm text-destructive">
                {error}
              </p>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmar contraseña</Label>

            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Repite tu contraseña"
              autoComplete="new-password"
              required
              disabled={isPending || state.success}
            />

            {state.errors?.confirmPassword?.map((error) => (
              <p key={error} className="text-sm text-destructive">
                {error}
              </p>
            ))}
          </div>

          {state.message && (
            <Alert variant={state.success ? "success" : "destructive"}>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          {state.success ? (
            <Link href="/login" className={cn(buttonVariants(), "w-full")}>
              Ir al inicio de sesión
            </Link>
          ) : (
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Actualizando...
                </>
              ) : (
                <>
                  <LockKeyhole className="mr-2 h-4 w-4" />
                  Actualizar contraseña
                </>
              )}
            </Button>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
