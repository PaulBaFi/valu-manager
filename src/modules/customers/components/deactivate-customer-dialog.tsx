"use client";

import { useState, useTransition } from "react";
import { UserX } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

import { deactivateCustomerAction } from "../actions/deactivate-customer.action";

interface DeactivateCustomerDialogProps {
  customerId: string;
  customerName: string;
}

export function DeactivateCustomerDialog({
  customerId,
  customerName,
}: DeactivateCustomerDialogProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleDeactivate() {
    setMessage("");

    startTransition(async () => {
      const result = await deactivateCustomerAction(customerId);

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      setOpen(false);
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        nativeButton={false}
        render={
          <DropdownMenuItem
            variant="destructive"
            onSelect={(event) => event.preventDefault()}
          />
        }
      >
        <UserX className="size-4" />
        Desactivar cliente
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Desactivar este cliente?</AlertDialogTitle>

          <AlertDialogDescription>
            Vas a desactivar a{" "}
            <strong className="text-ink-heading">{customerName}</strong>. Su
            ficha y su historial de citas, atenciones, pagos y observaciones se
            conservarán.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {message && (
          <p className="text-sm text-danger-600" role="alert">
            {message}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>

          <AlertDialogAction
            disabled={isPending}
            onClick={(event) => {
              event.preventDefault();
              handleDeactivate();
            }}
            className="bg-danger-600 text-white hover:bg-danger-600/90"
          >
            {isPending ? "Desactivando..." : "Sí, desactivar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
