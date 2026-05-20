import { useState, useRef, useEffect } from "react"
import type { Passage } from "@/data/sample-data"
import { cn } from "@/lib/utils"

interface PaperSelectorProps {
  passages: Passage[]
  current: number
  onSelect: (idx: number) => void
}

export function PaperSelector({ passages, current, onSelect }: PaperSelectorProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handle = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handle)
    return () => document.removeEventListener("mousedown", handle)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-[0.78rem] font-sans"
      >
        <span className="font-medium">{passages[current].title}</span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className={cn("transition-transform", open && "rotate-180")}
        >
          <path d="M2 4l3 3 3-3" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 bg-command border border-white/10 rounded-lg shadow-xl overflow-hidden min-w-[200px] z-[110]">
          {passages.map((p, i) => (
            <button
              key={p.id}
              className={cn(
                "w-full px-3 py-2 text-left text-[0.78rem] font-sans transition-colors flex items-center gap-2",
                i === current
                  ? "bg-accent text-white"
                  : "text-[#d6d3d1] hover:bg-white/10"
              )}
              onClick={() => {
                onSelect(i)
                setOpen(false)
              }}
            >
              <span className="font-medium">{p.title}</span>
              <span className="text-[0.68rem] opacity-60 truncate">
                {p.heading.length > 30 ? p.heading.slice(0, 30) + "..." : p.heading}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
