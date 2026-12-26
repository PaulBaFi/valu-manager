import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type FormActionsProps = {
  cancelHref: string;
  submitLabel?: string;
  pendingLabel?: string;
  isPending?: boolean;
  submitDisabled?: boolean;
  className?: string;
};

export function FormActions({
  cancelHref,
  submitLabel = "Guardar",
  pendingLabel = "Guardando...",
  isPending = false,
  submitDisabled = false,
  className,
}: FormActionsProps) {
  return (
    <div
      data-slot="form-actions"
      className={cn(
        "flex flex-col-reverse gap-2 border-t border-line-base pt-5 sm:flex-row sm:justify-end",
        className,
      )}
    >
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        render={<Link href={cancelHref} />}
      >
        Cancelar
      </Button>
      <Button type="submit" disabled={isPending || submitDisabled}>
        {isPending ? (
          <>
            <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            {pendingLabel}
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </div>
  );
}
