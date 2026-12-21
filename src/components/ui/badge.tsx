import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2 py-0.5 text-[0.7rem] font-medium whitespace-nowrap transition-all duration-150 outline-none focus-visible:border-primary-500 focus-visible:ring-4 focus-visible:ring-primary-100 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-danger-500 aria-invalid:ring-4 aria-invalid:ring-danger-100 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary-600 text-base-white [a]:hover:bg-primary-500",
        secondary:
          "border-line-accent bg-surface-accent text-ink-heading [a]:hover:bg-surface-accent/80",
        outline:
          "border-line-base bg-surface-card text-ink-body [a]:hover:border-line-accent [a]:hover:bg-surface-accent/60 [a]:hover:text-ink-heading",
        ghost:
          "border-transparent bg-transparent text-ink-body [a]:hover:bg-surface-accent [a]:hover:text-ink-heading",
        success:
          "border-success-400 bg-success-50 text-success-600 [a]:hover:bg-success-100",
        warning:
          "border-alert-400 bg-alert-50 text-alert-600 [a]:hover:bg-alert-100",
        info: "border-info-400 bg-info-50 text-info-600 [a]:hover:bg-info-100",
        destructive:
          "border-danger-400 bg-danger-50 text-danger-600 focus-visible:border-danger-500 focus-visible:ring-danger-100 [a]:hover:bg-danger-100",
        link: "h-auto rounded-none border-transparent bg-transparent px-0 py-0 text-primary-600 underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
