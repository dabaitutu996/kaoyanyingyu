import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"

interface MoreMenuProps {
  highlightMode: string | null
  onHighlightChange: (mode: string | null) => void
  onClearHighlights: () => void
}

const highlightColors = [
  { id: "hl-yellow", label: "黄色高亮", color: "bg-hl-yellow" },
  { id: "hl-green", label: "绿色高亮", color: "bg-hl-green" },
  { id: "hl-pink", label: "粉色高亮", color: "bg-hl-pink" },
]

export function MoreMenu({
  highlightMode,
  onHighlightChange,
  onClearHighlights,
}: MoreMenuProps) {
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
        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
        aria-label="More options"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <circle cx="8" cy="3" r="1" fill="currentColor" />
          <circle cx="8" cy="8" r="1" fill="currentColor" />
          <circle cx="8" cy="13" r="1" fill="currentColor" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-1 bg-command border border-white/10 rounded-lg shadow-xl overflow-hidden min-w-[160px] z-[110]">
          <div className="px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.1em] text-[#78716c] font-sans">
            高亮工具
          </div>
          {highlightColors.map((c) => (
            <button
              key={c.id}
              className={cn(
                "w-full px-3 py-2 text-left text-[0.78rem] font-sans transition-colors flex items-center gap-2.5",
                highlightMode === c.id
                  ? "bg-white/10 text-white"
                  : "text-[#d6d3d1] hover:bg-white/10"
              )}
              onClick={() => {
                onHighlightChange(highlightMode === c.id ? null : c.id)
                setOpen(false)
              }}
            >
              <span className={cn("w-3 h-3 rounded-sm", c.color)} />
              <span>{c.label}</span>
              {highlightMode === c.id && (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className="ml-auto"
                >
                  <path d="M2 6l3 3 5-5" />
                </svg>
              )}
            </button>
          ))}
          <div className="border-t border-white/10" />
          <button
            className="w-full px-3 py-2 text-left text-[0.78rem] font-sans text-[#d6d3d1] hover:bg-white/10 transition-colors flex items-center gap-2.5"
            onClick={() => {
              onClearHighlights()
              onHighlightChange(null)
              setOpen(false)
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            >
              <path d="M2 7h10" />
              <path d="M5 4l-3 3 3 3" />
              <path d="M9 4l3 3-3 3" />
            </svg>
            <span>清除高亮</span>
          </button>
          <button
            className="w-full px-3 py-2 text-left text-[0.78rem] font-sans text-[#78716c] hover:bg-white/10 transition-colors flex items-center gap-2.5"
            onClick={() => setOpen(false)}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            >
              <path d="M7 2v7M4 7l3 3 3-3" />
              <path d="M2 11h10" />
            </svg>
            <span>下载 PDF（即将推出）</span>
          </button>
        </div>
      )}
    </div>
  )
}
