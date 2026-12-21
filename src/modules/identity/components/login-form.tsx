"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, LogIn } from "lucide-react";

import { loginAction } from "../actions/login.action";
import { initialLoginState } from "../types/login.types";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    initialLoginState,
  );

  return (
    <Card className="w-full">
      <CardHeader className="gap-2">
        <CardTitle className="text-2xl font-bold sm:text-3xl">
          Iniciar sesión
        </CardTitle>
        <CardDescription className="text-base">
          Ingresa tus credenciales para acceder al sistema.
        </CardDescription>
      </CardHeader>

      <hr className="border-line-base" />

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
            />
            {state.errors?.email && (
              <p className="text-sm text-danger-600">{state.errors.email[0]}</p>
            )}
          </div>

          <div className="mb-6 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Link
                href="/forgot-password"
                className="text-sm font-medium text-primary-600 transition-colors hover:text-primary-500 hover:underline underline-offset-4"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              required
            />
            {state.errors?.password && (
              <p className="text-sm text-danger-600">
                {state.errors.password[0]}
              </p>
            )}
          </div>

          {state.message && (
            <Alert variant={state.success ? "success" : "destructive"}>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Ingresando...
              </>
            ) : (
              <>
                <LogIn className="mr-2 h-4 w-4" />
                Iniciar sesión
              </>
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center">
        <p className="text-sm text-ink-body">
          ¿No tienes una cuenta?{" "}
          <Link
            href="/register"
            className="font-semibold text-primary-600 transition-colors hover:text-primary-500 hover:underline underline-offset-4"
          >
            Registrarse
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
