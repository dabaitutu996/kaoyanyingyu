import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 disabled:pointer-events-none disabled:opacity-40 active:scale-[0.97]",
  {
    variants: {
      variant: {
        default: "bg-accent text-white hover:bg-accent-hover shadow-xs",
        secondary: "bg-surface text-ink border border-border hover:bg-surface-hover",
        ghost: "text-ink-light hover:bg-surface hover:text-ink",
        outline: "border border-border bg-transparent hover:bg-surface text-ink-light hover:text-ink",
        subtle: "text-ink-muted hover:text-ink hover:bg-surface",
        danger: "bg-wrong text-white hover:bg-wrong/90 shadow-xs",
      },
      size: {
        default: "h-9 px-4 py-2 rounded-lg text-[0.82rem]",
        sm: "h-7 px-2.5 text-xs rounded-md",
        md: "h-8 px-3 text-xs rounded-md",
        lg: "h-10 px-5 rounded-lg",
        icon: "h-8 w-8 rounded-lg",
        "icon-sm": "h-7 w-7 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
