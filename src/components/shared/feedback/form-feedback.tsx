import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export type FormFeedbackProps = {
  message?: string | null;
  type?: "success" | "error" | "info";
  className?: string;
};

const styles = {
  success: "border-success-400 bg-success-50 text-success-600",
  error: "border-danger-400 bg-danger-50 text-danger-600",
  info: "border-line-accent bg-surface-accent text-ink-body",
} as const;

export function FormFeedback({
  message,
  type = "error",
  className,
}: FormFeedbackProps) {
  if (!message) return null;
  const Icon =
    type === "success" ? CheckCircle2 : type === "error" ? AlertCircle : Info;
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      data-slot="form-feedback"
      className={cn(
        "flex items-start gap-2 rounded-xl border px-3.5 py-3 text-sm",
        styles[type],
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
