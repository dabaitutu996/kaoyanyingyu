import { Button } from "@/components/ui/button"
import type { Dispatch, SetStateAction } from "react"
import type { useTimer } from "@/hooks/use-timer"
import type { Passage } from "@/data/sample-data"
import { PaperSelector } from "@/components/PaperSelector"
import { MoreMenu } from "@/components/MoreMenu"

interface CommandBarProps {
  mode: "practice" | "exam"
  onModeChange: (mode: "practice" | "exam") => void
  highlightMode: string | null
  onHighlightChange: (mode: string | null) => void
  onClearHighlights: () => void
  timer: ReturnType<typeof useTimer>
  passages: Passage[]
  currentPassage: number
  onSelectPassage: (idx: number) => void
  zoom: number
  onZoomChange: Dispatch<SetStateAction<number>>
}

export function CommandBar({
  mode,
  onModeChange,
  highlightMode,
  onHighlightChange,
  onClearHighlights,
  timer,
  passages,
  currentPassage,
  onSelectPassage,
  zoom,
  onZoomChange,
}: CommandBarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-[100] h-[var(--cmd-h)] bg-command text-command-text command-shadow flex items-center px-4 gap-3">
      <div className="flex items-baseline gap-2 min-w-0">
        <h1 className="text-[0.88rem] font-semibold tracking-[0.02em] font-sans whitespace-nowrap">
          ExamReader
        </h1>
        <span className="hidden sm:inline text-[0.68rem] text-[#78716c] font-sans">
          考研英语真题
        </span>
      </div>

      <div className="hidden md:block w-px h-5 bg-white/10 mx-1" />

      <PaperSelector
        passages={passages}
        current={currentPassage}
        onSelect={onSelectPassage}
      />

      <div className="hidden md:block w-px h-5 bg-white/10 mx-1" />

      <div className="flex bg-white/8 rounded-lg overflow-hidden text-[0.72rem] font-sans">
        <button
          className={`px-3 py-1.5 transition-all ${
            mode === "practice"
              ? "bg-accent text-white font-medium"
              : "text-[#a8a29e] hover:text-white"
          }`}
          onClick={() => onModeChange("practice")}
        >
          练习模式
        </button>
        <button
          className={`px-3 py-1.5 transition-all ${
            mode === "exam"
              ? "bg-accent text-white font-medium"
              : "text-[#a8a29e] hover:text-white"
          }`}
          onClick={() => onModeChange("exam")}
        >
          考试模式
        </button>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onZoomChange((value) => Math.max(0.8, value - 0.1))}
          title="缩小"
          className="text-[#78716c] hover:text-white hover:bg-white/10 text-[0.72rem] font-sans"
        >
          A-
        </Button>
        <span className="text-[0.68rem] text-[#78716c] font-sans min-w-[32px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => onZoomChange((value) => Math.min(1.5, value + 0.1))}
          title="放大"
          className="text-[#78716c] hover:text-white hover:bg-white/10 text-[0.72rem] font-sans"
        >
          A+
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-[0.82rem] tabular-nums font-mono">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" className="text-[#78716c]">
            <circle cx="7.5" cy="8" r="5.5" />
            <path d="M7.5 5.5V8l2 1.5" />
            <path d="M5.5 1.5h4" />
          </svg>
          <span className="min-w-[56px] text-center">{timer.display}</span>
        </div>
        <div className="flex gap-0.5">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={timer.start}
            disabled={timer.running}
            title="Start timer"
            className="text-[#78716c] hover:text-white hover:bg-white/10"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
              <path d="M2 1l9 5-9 5z" />
            </svg>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={timer.pause}
            disabled={!timer.running}
            title="Pause timer"
            className="text-[#78716c] hover:text-white hover:bg-white/10"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
              <rect x="2" y="2" width="3" height="8" rx="0.5" />
              <rect x="7" y="2" width="3" height="8" rx="0.5" />
            </svg>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={timer.reset}
            title="Reset timer"
            className="text-[#78716c] hover:text-white hover:bg-white/10"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
              <path d="M1.5 2v3h3" />
              <path d="M1.5 5A4.5 4.5 0 1 1 3 9" />
            </svg>
          </Button>
        </div>
      </div>

      <div className="w-px h-5 bg-white/10 mx-1" />

      <MoreMenu
        highlightMode={highlightMode}
        onHighlightChange={onHighlightChange}
        onClearHighlights={onClearHighlights}
      />
    </header>
  )
}
