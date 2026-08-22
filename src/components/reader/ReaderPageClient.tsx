'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { SAMPLE_DATA } from '@/data/sample-data'
import type { DictionaryResult } from '@/lib/dictionary'
import { fetchDictionaryBatch, lookupDictionaryWord } from '@/lib/dictionary'
import { extractPassageWords, normalizeDictionaryWord } from '@/lib/passage-words'
import { useTimer } from '@/hooks/use-timer'
import { BottomAnswerBar } from '@/components/reader/BottomAnswerBar'
import { CommandBar } from '@/components/reader/CommandBar'
import { ReadingSurface } from '@/components/reader/ReadingSurface'
import { ResultsDialog } from '@/components/reader/ResultsDialog'
import { Popover } from '@heroui/react'

interface ReaderPageClientProps {
  initialPassageIndex: number
}

export function ReaderPageClient({ initialPassageIndex }: ReaderPageClientProps) {
  const [mode, setMode] = useState<'practice' | 'exam'>('practice')
  const [currentPassage, setCurrentPassage] = useState(initialPassageIndex)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [highlightMode, setHighlightMode] = useState<string | null>(null)
  const [highlights, setHighlights] = useState<Record<string, string>>({})
  const [dictResult, setDictResult] = useState<DictionaryResult | null>(null)
  const [dictRect, setDictRect] = useState<DOMRect | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [zoom, setZoom] = useState(1)
  const lookupRequest = useRef(0)
  const dictionaryCache = useRef(new Map<string, DictionaryResult>())
  const pendingWordRequests = useRef(new Map<string, Promise<DictionaryResult>>())
  const containerRef = useRef<HTMLDivElement>(null)
  const timer = useTimer()

  const handleAnswer = useCallback((questionId: number, letter: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: letter }))
  }, [])

  const handleHighlight = useCallback((key: string, cls: string) => {
    setHighlights((prev) => {
      const next = { ...prev }
      if (next[key]) delete next[key]
      else next[key] = cls
      return next
    })
  }, [])

  const handleClearHighlights = useCallback(() => {
    setHighlights({})
  }, [])

  useEffect(() => {
    const passage = SAMPLE_DATA[currentPassage]
    const words = extractPassageWords(passage).filter((word) => !dictionaryCache.current.has(word))
    if (!words.length) return

    let cancelled = false
    void fetchDictionaryBatch(words)
      .then((entries) => {
        if (cancelled) return
        for (const [word, result] of Object.entries(entries)) {
          dictionaryCache.current.set(word, result)
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [currentPassage])

  const handleWordClick = useCallback((word: string, rect: DOMRect) => {
    const normalized = normalizeDictionaryWord(word)
    if (!normalized) return

    const requestId = lookupRequest.current + 1
    lookupRequest.current = requestId
    setDictRect(rect)

    const cached = dictionaryCache.current.get(normalized)
    if (cached) {
      setDictResult(cached)
      return
    }

    setDictResult({
      word: normalized,
      phonetic: '',
      meanings: [],
      source: 'ecdict',
      status: 'loading',
    })

    let pending = pendingWordRequests.current.get(normalized)
    if (!pending) {
      pending = lookupDictionaryWord(normalized)
      pendingWordRequests.current.set(normalized, pending)
    }

    void pending
      .then((result) => {
        dictionaryCache.current.set(normalized, result)
        pendingWordRequests.current.delete(normalized)
        if (lookupRequest.current === requestId) setDictResult(result)
      })
      .catch(() => {
        pendingWordRequests.current.delete(normalized)
        if (lookupRequest.current === requestId) {
          setDictResult({
            word: normalized,
            phonetic: '',
            meanings: [],
            source: 'local',
            status: 'error',
          })
        }
      })
  }, [])

  useEffect(() => {
    if (!dictResult) return

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('[data-word]') && !target.closest('[data-popover]')) {
        setDictResult(null)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [dictResult])

  return (
    <div className={mode === 'exam' ? 'exam-mode' : 'practice-mode'}>
      <CommandBar
        mode={mode}
        onModeChange={setMode}
        highlightMode={highlightMode}
        onHighlightChange={setHighlightMode}
        onClearHighlights={handleClearHighlights}
        timer={timer}
        passages={SAMPLE_DATA}
        currentPassage={currentPassage}
        onSelectPassage={setCurrentPassage}
        zoom={zoom}
        onZoomChange={setZoom}
      />

      <div className="mt-[var(--cmd-h)] flex h-[calc(100dvh-var(--cmd-h))] flex-col overflow-hidden">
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
          zoom={zoom}
        />
      </div>

      <BottomAnswerBar
        questions={SAMPLE_DATA[currentPassage].questions}
        answers={answers}
        onSubmit={() => setShowResults(true)}
      />

      <div
        className="fixed pointer-events-none z-[250]"
        style={{
          left: dictRect ? dictRect.left : 0,
          top: dictRect ? dictRect.top : 0,
          width: dictRect ? dictRect.width : 0,
          height: dictRect ? dictRect.height : 0,
        }}
      >
        {dictResult && (
          <Popover
            isOpen={!!dictResult}
            onOpenChange={(open) => {
              if (!open) setDictResult(null)
            }}
          >
            <Popover.Trigger>
              <span className="absolute inset-0 block" />
            </Popover.Trigger>
            <Popover.Content placement="bottom" className="max-w-[280px] bg-paper border border-border shadow-lg px-3.5 py-2.5 rounded-xl pointer-events-auto z-[250]">
              <Popover.Dialog className="outline-none">
                <div className="mb-2 flex items-baseline gap-2">
                  <div className="text-[0.88rem] font-bold text-ink font-sans mb-0.5">{dictResult.word}</div>
                  {dictResult.phonetic ? (
                    <div className="text-[0.72rem] text-ink-muted font-mono mb-1.5">{dictResult.phonetic}</div>
                  ) : null}
                </div>

                {dictResult.status === 'loading' ? (
                  <div className="text-[0.78rem] text-ink-muted">查询中...</div>
                ) : null}

                {dictResult.meanings.map((meaning, index) => (
                  <div key={index} className="mb-2 last:mb-0">
                    <div className="flex items-baseline gap-2">
                      <span className="min-w-[32px] font-sans text-[0.72rem] font-bold text-accent">
                        {meaning.posLabel}
                      </span>
                      {meaning.translation ? (
                        <span className="text-[0.82rem] font-bold text-ink">{meaning.translation}</span>
                      ) : null}
                    </div>
                    {meaning.usage ? (
                      <div className="mt-0.5 pl-8 text-[0.72rem] text-ink-muted">{meaning.usage}</div>
                    ) : null}
                  </div>
                ))}

                {dictResult.status === 'success' && dictResult.meanings.length === 0 ? (
                  <div className="text-[0.78rem] text-ink-muted">未找到释义</div>
                ) : null}

                {dictResult.status === 'error' ? (
                  <div className="text-[0.78rem] text-ink-muted">查询失败，请重试</div>
                ) : null}
              </Popover.Dialog>
            </Popover.Content>
          </Popover>
        )}
      </div>

      <ResultsDialog open={showResults} onOpenChange={setShowResults} passages={SAMPLE_DATA} answers={answers} />
    </div>
  )
}
