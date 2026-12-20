"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2, Mail } from "lucide-react";

import { forgotPasswordAction } from "../actions/forgot-password.action";
import { initialForgotPasswordState } from "../types/forgot-password.types";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    forgotPasswordAction,
    initialForgotPasswordState,
  );

  return (
    <Card className="w-full">
      <CardHeader className="gap-2">
        <CardTitle className="text-2xl font-bold sm:text-3xl">
          Recuperar contraseña
        </CardTitle>
        <CardDescription className="text-base">
          Ingresa tu correo electrónico para recibir instrucciones de
          recuperación.
        </CardDescription>
      </CardHeader>

      <hr />

      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Correo electrónico</Label>

            <Input
              id="email"
              name="email"
              type="email"
              placeholder="correo@ejemplo.com"
              autoComplete="email"
              required
              disabled={isPending}
            />

            {state.errors?.email?.map((error) => (
              <p key={error} className="text-sm text-destructive">
                {error}
              </p>
            ))}
          </div>

          {state.message && (
            <Alert variant={state.success ? "default" : "destructive"}>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Mail className="mr-2 h-4 w-4" />
                Enviar instrucciones
              </>
            )}
          </Button>

          <div className="text-center">
            <Link
              href="/login"
              className="text-sm text-primary hover:underline"
            >
              Volver al inicio de sesión
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
