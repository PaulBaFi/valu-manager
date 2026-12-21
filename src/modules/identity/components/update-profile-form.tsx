"use client";

import { useActionState } from "react";
import { Loader2, Save, UserRound } from "lucide-react";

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

import { updateProfileAction } from "../actions/update-profile.action";
import { initialUpdateProfileState } from "../types/update-profile.types";

type UpdateProfileFormProps = {
  profile: {
    first_name: string;
    last_name: string;
    phone: string | null;
  };
};

export function UpdateProfileForm({ profile }: UpdateProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialUpdateProfileState,
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <UserRound className="h-5 w-5" />
          <CardTitle>Información personal</CardTitle>
        </div>
        <CardDescription>Actualiza los datos de tu perfil.</CardDescription>
      </CardHeader>

      <hr />

      <CardContent>
        <form action={formAction} className="space-y-5">
          {state.message && (
            <Alert variant={state.success ? "success" : "destructive"}>
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="firstName">Nombres</Label>
            <Input
              id="firstName"
              name="firstName"
              defaultValue={profile.first_name}
              required
              minLength={2}
              disabled={isPending}
            />
            {state.errors?.firstName?.map((error) => (
              <p key={error} className="text-sm text-destructive">
                {error}
              </p>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastName">Apellidos</Label>
            <Input
              id="lastName"
              name="lastName"
              defaultValue={profile.last_name}
              required
              minLength={2}
              disabled={isPending}
            />
            {state.errors?.lastName?.map((error) => (
              <p key={error} className="text-sm text-destructive">
                {error}
              </p>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Teléfono</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              defaultValue={profile.phone ?? ""}
              maxLength={20}
              disabled={isPending}
            />
            {state.errors?.phone?.map((error) => (
              <p key={error} className="text-sm text-destructive">
                {error}
              </p>
            ))}
          </div>

          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Guardar cambios
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
