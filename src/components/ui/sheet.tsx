import * as React from "react"
import { cn } from "@/lib/utils"

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  side?: "left" | "right"
  children: React.ReactNode
}

function Sheet({ open, onOpenChange, side = "right", children }: SheetProps) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[200] lg:hidden">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={() => onOpenChange(false)}
      />
      <div
        className={cn(
          "absolute top-0 bottom-0 w-[min(85vw,360px)] bg-paper shadow-xl flex flex-col",
          side === "right" ? "right-0" : "left-0"
        )}
      >
        {children}
      </div>
    </div>
  )
}

function SheetHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center justify-between px-4 py-3 border-b border-border shrink-0", className)} {...props}>
      {children}
    </div>
  )
}

function SheetClose({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-7 h-7 rounded-md flex items-center justify-center text-ink-muted hover:bg-surface hover:text-ink transition-colors"
      aria-label="Close"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M1 1l12 12M13 1L1 13" />
      </svg>
    </button>
  )
}

export { Sheet, SheetHeader, SheetClose }
