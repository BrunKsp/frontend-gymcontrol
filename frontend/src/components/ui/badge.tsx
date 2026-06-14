import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:   "border-transparent bg-sky-500 text-white shadow-sm",
        secondary: "border-transparent bg-sky-100 text-sky-800",
        outline:   "border-sky-200 text-sky-700 bg-sky-50",
        destructive: "border-transparent bg-red-100 text-red-700",
        success:   "border-transparent bg-emerald-100 text-emerald-700",
        warning:   "border-transparent bg-amber-100 text-amber-700",
        danger:    "border-transparent bg-red-100 text-red-700",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function Badge({ className, variant, ...props }: React.ComponentProps<"div"> & VariantProps<typeof badgeVariants>) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
