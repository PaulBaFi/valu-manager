import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-line-base bg-surface-card px-3.5 py-2 text-base text-ink-heading shadow-[0_1px_2px_rgba(46,31,21,0.04)] transition-all duration-150 outline-none sm:h-12 sm:px-4 sm:text-[0.95rem]",
        "placeholder:text-ink-label",
        "hover:border-line-accent",
        "focus-visible:border-primary-500 focus-visible:bg-base-white focus-visible:ring-4 focus-visible:ring-primary-100",
        "file:mr-3 file:inline-flex file:h-7 file:items-center file:rounded-md file:border-0 file:bg-surface-accent file:px-2.5 file:text-xs file:font-medium file:text-ink-heading hover:file:bg-line-base/70",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-line-base/70 disabled:bg-surface-accent disabled:text-ink-label disabled:opacity-80",
        "aria-invalid:border-danger-600 aria-invalid:bg-danger-50/40 aria-invalid:ring-4 aria-invalid:ring-danger-400/35",
        className
      )}
      {...props}
    />
  )
}

export { Input }