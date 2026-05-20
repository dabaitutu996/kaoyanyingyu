import { useState, useCallback, useRef, useEffect } from "react"
import { SAMPLE_DATA } from "@/data/sample-data"
import { useTimer } from "@/hooks/use-timer"
import { lookupDictionaryWord } from "@/lib/dictionary"
import type { DictionaryResult } from "@/lib/dictionary"
import { CommandBar } from "@/components/CommandBar"
import { ReadingSurface } from "@/components/ReadingSurface"
import { BottomAnswerBar } from "@/components/BottomAnswerBar"
import { ResultsDialog } from "@/components/ResultsDialog"
import {
  Popover,
  PopoverWord,
  PopoverPhonetic,
} from "@/components/ui/popover"

export default function App() {
  const [mode, setMode] = useState<"practice" | "exam">("practice")
  const [currentPassage, setCurrentPassage] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [highlightMode, setHighlightMode] = useState<string | null>(null)
  const [highlights, setHighlights] = useState<Record<string, string>>({})
  const [dictResult, setDictResult] = useState<DictionaryResult | null>(null)
  const [dictRect, setDictRect] = useState<DOMRect | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [zoom, setZoom] = useState(1)
  const lookupRequest = useRef(0)
  const containerRef = useRef<HTMLDivElement>(null)

  const timer = useTimer()

  const handleAnswer = useCallback(
    (qid: number, letter: string) => {
      setAnswers((prev) => ({ ...prev, [qid]: letter }))
    },
    []
  )

  const handleHighlight = useCallback(
    (key: string, cls: string) => {
      setHighlights((prev) => {
        const next = { ...prev }
        if (next[key]) {
          delete next[key]
        } else {
          next[key] = cls
        }
        return next
      })
    },
    []
  )

  const handleClearHighlights = useCallback(() => {
    setHighlights({})
  }, [])

  const handleWordClick = useCallback((word: string, rect: DOMRect) => {
    const requestId = lookupRequest.current + 1
    lookupRequest.current = requestId
    setDictRect(rect)
    setDictResult({
      word,
      phonetic: "",
      meanings: [],
      source: "api",
      status: "loading",
    })

    void lookupDictionaryWord(word).then((result) => {
      if (lookupRequest.current === requestId) {
        setDictResult(result)
      }
    })
  }, [])

  const handleSelectPassage = useCallback((idx: number) => {
    setCurrentPassage(idx)
  }, [])

  useEffect(() => {
    if (!dictResult) return
    const handle = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest("[data-word]") && !target.closest("[data-popover]")) {
        setDictResult(null)
      }
    }
    document.addEventListener("mousedown", handle)
    return () => document.removeEventListener("mousedown", handle)
  }, [dictResult])

  const popoverX = dictRect
    ? Math.min(dictRect.left, window.innerWidth - 300)
    : 0
  const popoverY = dictRect ? dictRect.bottom + 8 : 0

  const currentQuestions = SAMPLE_DATA[currentPassage].questions

  useEffect(() => {
    document.documentElement.style.fontSize = `${15 * zoom}px`
    return () => {
      document.documentElement.style.fontSize = ""
    }
  }, [zoom])

  return (
    <div className={mode === "exam" ? "exam-mode" : "practice-mode"}>
      <CommandBar
        mode={mode}
        onModeChange={setMode}
        highlightMode={highlightMode}
        onHighlightChange={setHighlightMode}
        onClearHighlights={handleClearHighlights}
        timer={timer}
        passages={SAMPLE_DATA}
        currentPassage={currentPassage}
        onSelectPassage={handleSelectPassage}
        zoom={zoom}
        onZoomChange={setZoom}
      />

      <div className="h-[calc(100dvh-var(--cmd-h))] mt-[var(--cmd-h)] overflow-hidden flex flex-col">
        <ReadingSurface
          passage={SAMPLE_DATA[currentPassage]}
          passageIdx={currentPassage}
          mode={mode}
          answers={answers}
          onAnswer={handleAnswer}
          onWordClick={handleWordClick}
          highlightMode={highlightMode}
          highlights={highlights}
          onHighlight={handleHighlight}
          containerRef={containerRef}
        />
      </div>

      <BottomAnswerBar
        questions={currentQuestions}
        answers={answers}
        onSubmit={() => setShowResults(true)}
      />

      <div data-popover>
        <Popover visible={!!dictResult} x={popoverX} y={popoverY}>
          {dictResult && (
            <>
              <div className="flex items-baseline gap-2 mb-2">
                <PopoverWord>{dictResult.word}</PopoverWord>
                {dictResult.phonetic && (
                  <PopoverPhonetic>{dictResult.phonetic}</PopoverPhonetic>
                )}
              </div>

              {dictResult.status === "loading" && (
                <div className="text-[0.78rem] text-ink-muted">查询中...</div>
              )}

              {dictResult.meanings.map((m, i) => (
                <div key={i} className="mb-2 last:mb-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[0.72rem] font-bold text-accent font-sans min-w-[32px]">
                      {m.posLabel}
                    </span>
                    {m.translation && (
                      <span className="text-[0.82rem] font-bold text-ink">
                        {m.translation}
                      </span>
                    )}
                  </div>
                  {m.usage && (
                    <div className="text-[0.72rem] text-ink-muted mt-0.5 pl-8">
                      {m.usage}
                    </div>
                  )}
                </div>
              ))}

              {dictResult.status === "success" && dictResult.meanings.length === 0 && (
                <div className="text-[0.78rem] text-ink-muted">未找到释义</div>
              )}
              {dictResult.status === "error" && (
                <div className="text-[0.78rem] text-ink-muted">查询失败，请重试</div>
              )}
            </>
          )}
        </Popover>
      </div>

      <ResultsDialog
        open={showResults}
        onOpenChange={setShowResults}
        passages={SAMPLE_DATA}
        answers={answers}
      />
    </div>
  )
}
