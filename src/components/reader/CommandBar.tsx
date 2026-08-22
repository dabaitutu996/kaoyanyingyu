import { Button } from "@heroui/react"
import type { Dispatch, SetStateAction } from "react"
import type { useTimer } from "@/hooks/use-timer"
import type { Passage } from "@/data/sample-data"
import { PaperSelector } from "@/components/reader/PaperSelector"
import { MoreMenu } from "@/components/reader/MoreMenu"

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
    <header className="fixed top-0 left-0 right-0 z-[100] h-[var(--cmd-h)] bg-command text-command-text command-shadow flex items-center px-3 md:px-5 gap-2.5 font-sans">
      <div className="flex items-baseline gap-2 min-w-0">
        <h1 className="text-[0.84rem] font-semibold tracking-[0.03em] whitespace-nowrap text-ink">
          真题阅读器
        </h1>
        <span className="hidden sm:inline text-[0.68rem] text-ink-muted">
          安静刷题
        </span>
      </div>

      <div className="hidden md:block w-px h-5 bg-border mx-1" />

      <PaperSelector
        passages={passages}
        current={currentPassage}
        onSelect={onSelectPassage}
      />

      <div className="hidden md:block w-px h-5 bg-border mx-1" />

      <div className="hidden sm:grid grid-cols-2 h-8 bg-surface rounded-full text-[0.72rem] border border-border p-0.5 leading-none">
        <Button
          variant={mode === "practice" ? "secondary" : "ghost"}
          className={`h-7 min-w-[72px] px-3 rounded-full transition-colors flex items-center justify-center whitespace-nowrap border-0 ${
            mode === "practice"
              ? "bg-paper text-ink font-medium shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
          onPress={() => onModeChange("practice")}
        >
          练习模式
        </Button>
        <Button
          variant={mode === "exam" ? "secondary" : "ghost"}
          className={`h-7 min-w-[72px] px-3 rounded-full transition-colors flex items-center justify-center whitespace-nowrap border-0 ${
            mode === "exam"
              ? "bg-paper text-ink font-medium shadow-xs"
              : "text-ink-muted hover:text-ink"
          }`}
          onPress={() => onModeChange("exam")}
        >
          考试模式
        </Button>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-1">
        <span title="缩小">
          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            onPress={() => onZoomChange((value) => Math.max(0.8, value - 0.1))}
            className="text-ink-muted hover:text-ink hover:bg-surface text-[0.72rem] font-sans w-7 h-7 min-w-7"
          >
            A-
          </Button>
        </span>
        <span className="text-[0.68rem] text-ink-muted font-sans min-w-[32px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <span title="放大">
          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            onPress={() => onZoomChange((value) => Math.min(1.5, value + 0.1))}
            className="text-ink-muted hover:text-ink hover:bg-surface text-[0.72rem] font-sans w-7 h-7 min-w-7"
          >
            A+
          </Button>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden sm:flex items-center gap-1.5 text-[0.78rem] tabular-nums font-mono text-ink-light">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" className="text-[#78716c]">
            <circle cx="7.5" cy="8" r="5.5" />
            <path d="M7.5 5.5V8l2 1.5" />
            <path d="M5.5 1.5h4" />
          </svg>
          <span className="min-w-[56px] text-center">{timer.display}</span>
        </div>
        <div className="flex gap-0.5">
          <span title="Start timer">
            <Button
              variant="ghost"
              size="sm"
              isIconOnly
              onPress={timer.start}
              isDisabled={timer.running}
              className="text-ink-muted hover:text-ink hover:bg-surface w-7 h-7 min-w-7"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M2 1l9 5-9 5z" />
              </svg>
            </Button>
          </span>
          <span title="Pause timer">
            <Button
              variant="ghost"
              size="sm"
              isIconOnly
              onPress={timer.pause}
              isDisabled={!timer.running}
              className="text-ink-muted hover:text-ink hover:bg-surface w-7 h-7 min-w-7"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <rect x="2" y="2" width="3" height="8" rx="0.5" />
                <rect x="7" y="2" width="3" height="8" rx="0.5" />
              </svg>
            </Button>
          </span>
          <span title="Reset timer">
            <Button
              variant="ghost"
              size="sm"
              isIconOnly
              onPress={timer.reset}
              className="text-ink-muted hover:text-ink hover:bg-surface w-7 h-7 min-w-7"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
                <path d="M1.5 2v3h3" />
                <path d="M1.5 5A4.5 4.5 0 1 1 3 9" />
              </svg>
            </Button>
          </span>
        </div>
      </div>

      <div className="hidden sm:block w-px h-5 bg-border mx-1" />

      <MoreMenu
        highlightMode={highlightMode}
        onHighlightChange={onHighlightChange}
        onClearHighlights={onClearHighlights}
      />
    </header>
  )
}
