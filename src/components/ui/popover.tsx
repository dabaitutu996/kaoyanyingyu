import * as React from "react"
import { cn } from "@/lib/utils"

interface PopoverProps {
  visible: boolean
  x: number
  y: number
  children: React.ReactNode
}

function Popover({ visible, x, y, children }: PopoverProps) {
  if (!visible) return null
  return (
    <div
      className={cn(
        "fixed z-[250] bg-paper rounded-xl px-3.5 py-2.5 border border-border",
        "max-w-[280px] shadow-lg"
      )}
      style={{ left: x, top: y }}
    >
      {children}
    </div>
  )
}

function PopoverWord({ children }: { children: React.ReactNode }) {
  return <div className="text-[0.88rem] font-bold text-ink font-sans mb-0.5">{children}</div>
}

function PopoverPhonetic({ children }: { children: React.ReactNode }) {
  return <div className="text-[0.72rem] text-ink-muted font-mono mb-1.5">{children}</div>
}

function PopoverMeaning({ children }: { children: React.ReactNode }) {
  return <div className="text-[0.78rem] leading-5 text-ink-light">{children}</div>
}

export { Popover, PopoverWord, PopoverPhonetic, PopoverMeaning }
