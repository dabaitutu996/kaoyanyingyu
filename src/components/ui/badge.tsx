import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-[0.7rem] font-medium font-sans transition-colors",
  {
    variants: {
      variant: {
        default: "bg-surface text-ink-light border border-border",
        accent: "bg-accent-bg text-accent",
        correct: "bg-correct-bg text-correct-text",
        wrong: "bg-wrong-bg text-wrong-text",
        muted: "bg-surface text-ink-muted",
        dark: "bg-command text-command-text",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge }
