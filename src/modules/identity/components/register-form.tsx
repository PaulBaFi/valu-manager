"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, UserPlus } from "lucide-react";

import { registerAction } from "../actions/register.action";
import { initialRegisterState } from "../types/register.types";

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

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    initialRegisterState,
  );

  return (
    <Card className="w-full">
      <CardHeader className="gap-2">
        <CardTitle className="text-2xl font-bold sm:text-3xl">
          Crea una cuenta
        </CardTitle>
        <CardDescription className="text-base">
          Registra tus datos reales para crear tu cuenta,{" "}
          <b className="font-semibold text-ink-heading">
            si eres personal de la empresa
          </b>
          , comunícate con el administrador para tu acceso.
        </CardDescription>
      </CardHeader>

      <hr className="border-line-base" />

      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstName">Nombres</Label>
              <Input
                id="firstName"
                name="firstName"
                placeholder="Ingresa tus nombres"
                autoComplete="given-name"
                required
              />
              {state.errors?.firstName && (
                <p className="text-sm text-danger-600">
                  {state.errors.firstName[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="lastName">Apellidos</Label>
              <Input
                id="lastName"
                name="lastName"
                placeholder="Ingresa tus apellidos"
                autoComplete="family-name"
                required
              />
              {state.errors?.lastName && (
                <p className="text-sm text-danger-600">
                  {state.errors.lastName[0]}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
                <p className="text-sm text-danger-600">
                  {state.errors.email[0]}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="999 999 999"
                autoComplete="tel"
              />
              {state.errors?.phone && (
                <p className="text-sm text-danger-600">
                  {state.errors.phone[0]}
                </p>
              )}
            </div>
          </div>

          <div className="mb-8 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
                required
              />
              {state.errors?.password && (
                <p className="text-sm text-danger-600">
                  {state.errors.password[0]}
                </p>
              )}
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
              />
              {state.errors?.confirmPassword && (
                <p className="text-sm text-danger-600">
                  {state.errors.confirmPassword[0]}
                </p>
              )}
            </div>
          </div>

          {state.message && (
            <Alert variant={state.success ? "default" : "destructive"}>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Registrando...
              </>
            ) : (
              <>
                <UserPlus className="mr-2 h-4 w-4" />
                Crear cuenta
              </>
            )}
          </Button>
        </form>
      </CardContent>

      <CardFooter className="justify-center">
        <p className="text-sm text-ink-body">
          ¿Ya tienes una cuenta?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary-600 transition-colors hover:text-primary-500 hover:underline underline-offset-4"
          >
            Iniciar sesión
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
