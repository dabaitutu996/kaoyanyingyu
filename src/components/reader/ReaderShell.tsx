'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import { ArrowLeft, Timer, Play, Pause, RotateCcw } from 'lucide-react'
import { sectionLabel, type Section } from '@/lib/exam-set'
import { Button, Popover } from '@heroui/react'
import { QuestionTypeRouter } from '@/components/reader/QuestionTypeRouter'
import { ResultsDialog } from '@/components/reader/ResultsDialog'
import { useTimer } from '@/hooks/use-timer'
import { lookupDictionaryWord, type DictionaryResult } from '@/lib/dictionary'
import { normalizeDictionaryWord } from '@/lib/passage-words'
import { cn } from '@/lib/utils'

interface ReaderPaper {
  id: string
  title: string
  year: number | null
  examType: string | null
  section: string | null
  isInteractive: boolean
  parsedData: {
    passage?: string
    candidates?: Record<string, string>
    referenceText?: string
  } | null
}

interface ReaderQuestion {
  id: string
  questionNumber: number
  questionType: string
  stem: string
  options: Record<string, string> | null
  correctAnswer: unknown
}

interface SubmitResult {
  correct: number
  wrong: number
  total: number
}

export function ReaderShell({ paperId }: { paperId: string }) {
  const [paper, setPaper] = useState<ReaderPaper | null>(null)
  const [questions, setQuestions] = useState<ReaderQuestion[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState<SubmitResult | null>(null)

  // Interactive states from premium layout specs
  const [mode, setMode] = useState<'practice' | 'exam'>('practice')
  const [zoom, setZoom] = useState(1.0)
  const [highlightMode, setHighlightMode] = useState<string | null>(null)
  const [highlights, setHighlights] = useState<Record<string, string>>({})
  const [dictResult, setDictResult] = useState<DictionaryResult | null>(null)
  const [dictRect, setDictRect] = useState<DOMRect | null>(null)
  const [showResults, setShowResults] = useState(false)

  const timer = useTimer()
  const lookupRequest = useRef(0)
  const dictionaryCache = useRef(new Map<string, DictionaryResult>())
  const pendingWordRequests = useRef(new Map<string, Promise<DictionaryResult>>())

  useEffect(() => {
    // Start timer on page load
    timer.start()
    return () => timer.pause()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    Promise.all([
      fetch(`/api/papers/${paperId}`).then((res) => res.json()),
      fetch(`/api/papers/${paperId}/questions`).then((res) => res.json()),
    ])
      .then(([paperPayload, questionPayload]) => {
        setPaper(paperPayload.paper || null)
        setQuestions(questionPayload.questions || [])
        setAnswers({})
        setSubmitted(false)
        setResult(null)
      })
      .finally(() => setLoading(false))
  }, [paperId])

  const handleAnswer = useCallback((questionId: string, letter: string) => {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [questionId]: letter }))
  }, [submitted])

  const handleHighlight = useCallback((key: string, cls: string) => {
    setHighlights((prev) => {
      const next = { ...prev }
      if (next[key]) delete next[key]
      else next[key] = cls
      return next
    })
  }, [])

  // Audio pronouncer helper
  const speakWord = (word: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel() // Stop any current speech
      const utterance = new SpeechSynthesisUtterance(word)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  const handleWordClick = useCallback((word: string, rect: DOMRect) => {
    const normalized = normalizeDictionaryWord(word)
    if (!normalized) return

    const requestId = lookupRequest.current + 1
    lookupRequest.current = requestId
    setDictRect(rect)

    // Play US English audio pronunciation instantly
    speakWord(normalized)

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

  async function handleSubmit() {
    if (!paper?.isInteractive) return

    // Pause timer upon submission
    timer.pause()

    const res = await fetch('/api/attempts/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ paperId: paper.id, answers }),
    })

    const data = await res.json().catch(() => null)
    if (!res.ok || !data) return

    setSubmitted(true)
    setResult({
      correct: data.correct,
      wrong: data.wrong,
      total: data.total,
    })
    setShowResults(true)
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm font-sans text-ink-muted">
        <div className="inline-block w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mb-2" />
        <div>正在加载真题排版与解析数据...</div>
      </div>
    )
  }

  if (!paper) {
    return <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-wrong">试卷未找到</div>
  }

  // Mapping states for ResultsDialog compatibility
  const mappedQuestions = questions.map((q) => {
    const qNum = q.questionNumber || parseInt(q.id.split(':q')[1] || q.id.replace(/[^0-9]/g, '') || '1', 10)
    const optionsArray = q.options
      ? Object.entries(q.options).map(([letter, text]) => ({ letter, text }))
      : []
    return {
      id: qNum,
      stem: q.stem,
      options: optionsArray,
      answer: (q.correctAnswer as string) || 'A',
    }
  })

  const mockPassageForDialog = {
    id: 1,
    title: paper.title,
    heading: paper.title,
    sentences: [],
    questions: mappedQuestions,
  }

  const adaptedAnswersForDialog: Record<number, string> = {}
  Object.entries(answers).forEach(([key, val]) => {
    const parsedKey = parseInt(key.split(':q')[1] || key.replace(/[^0-9]/g, '') || '1', 10)
    adaptedAnswersForDialog[parsedKey] = val
  })

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pt-20 pb-28 md:px-6 relative">
      {/* Slim Sticky Top Bar */}
      <div className="fixed top-0 left-0 right-0 z-40 h-14 border-b border-border bg-paper/95 backdrop-blur-md shadow-xs select-none">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 md:px-6">
          {/* Left section: back + title */}
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center text-sm font-medium text-ink-muted hover:text-ink transition-colors shrink-0">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              <span className="hidden sm:inline">返回</span>
            </Link>
            <div className="w-px h-4 bg-border shrink-0" />
            <div className="flex flex-col min-w-0">
              <span className="truncate text-sm font-semibold text-ink font-serif leading-tight">
                {paper.title}
              </span>
              <span className="text-[0.68rem] text-ink-muted font-sans font-medium leading-none mt-0.5">
                {paper.year}年{paper.examType === 'english_1' ? '英语一' : '英语二'} · {sectionLabel(paper.section as Section) || paper.section || '--'}
              </span>
            </div>
          </div>

          {/* Center section: highlighter */}
          {paper.isInteractive && (
            <div className="hidden sm:flex items-center gap-1 bg-surface border border-border p-1 rounded-full shadow-2xs">
              <button
                onClick={() => setHighlightMode(highlightMode === "hl-yellow" ? null : "hl-yellow")}
                className={cn(
                  "w-5.5 h-5.5 rounded-full bg-[#FCE9A6] border transition-all hover:scale-110",
                  highlightMode === "hl-yellow" ? "border-accent ring-2 ring-accent/10 scale-105" : "border-transparent"
                )}
                title="黄色高亮"
              />
              <button
                onClick={() => setHighlightMode(highlightMode === "hl-green" ? null : "hl-green")}
                className={cn(
                  "w-5.5 h-5.5 rounded-full bg-[#C8E6CC] border transition-all hover:scale-110",
                  highlightMode === "hl-green" ? "border-accent ring-2 ring-accent/10 scale-105" : "border-transparent"
                )}
                title="绿色高亮"
              />
              <button
                onClick={() => setHighlightMode(highlightMode === "hl-pink" ? null : "hl-pink")}
                className={cn(
                  "w-5.5 h-5.5 rounded-full bg-[#F1CFD8] border transition-all hover:scale-110",
                  highlightMode === "hl-pink" ? "border-accent ring-2 ring-accent/10 scale-105" : "border-transparent"
                )}
                title="粉色高亮"
              />
              <div className="w-px h-3 bg-border mx-0.5" />
              <button
                onClick={() => setHighlights({})}
                className="w-5.5 h-5.5 rounded-full border border-border bg-paper text-ink-muted hover:text-ink hover:bg-surface flex items-center justify-center transition-all hover:scale-110"
                title="清除所有高亮"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>
          )}

          {/* Right section: mode, timer, zoom, reset */}
          <div className="flex items-center gap-3.5">
            {/* Mode Switcher */}
            {paper.isInteractive && (
              <div className="hidden md:grid grid-cols-2 h-7 bg-surface rounded-full text-[0.7rem] border border-border p-0.5 leading-none shrink-0">
                <button
                  className={cn(
                    "h-6 px-3 rounded-full transition-colors flex items-center justify-center whitespace-nowrap font-medium",
                    mode === "practice" ? "bg-paper text-ink shadow-xs" : "text-ink-muted hover:text-ink"
                  )}
                  onClick={() => setMode("practice")}
                >
                  练习
                </button>
                <button
                  className={cn(
                    "h-6 px-3 rounded-full transition-colors flex items-center justify-center whitespace-nowrap font-medium",
                    mode === "exam" ? "bg-paper text-ink shadow-xs" : "text-ink-muted hover:text-ink"
                  )}
                  onClick={() => setMode("exam")}
                >
                  考试
                </button>
              </div>
            )}

            {paper.isInteractive && <div className="hidden md:block w-px h-4 bg-border shrink-0" />}

            {/* Timer */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Timer className="w-3.5 h-3.5 text-ink-muted" />
              <span className="font-mono text-xs text-ink-muted min-w-[48px] text-center bg-surface px-1.5 py-0.5 rounded border border-border/60">
                {timer.display}
              </span>
              <button
                onClick={timer.running ? timer.pause : timer.start}
                className="w-6 h-6 rounded-full bg-surface hover:bg-surface-hover text-ink-muted hover:text-ink flex items-center justify-center border border-border/80"
                title={timer.running ? "暂停" : "开始"}
              >
                {timer.running ? (
                  <Pause className="w-3 h-3" />
                ) : (
                  <Play className="w-3 h-3 fill-current" />
                )}
              </button>
            </div>

            <div className="w-px h-4 bg-border shrink-0" />

            {/* Zoom */}
            <div className="flex items-center gap-1 font-sans text-xs shrink-0">
              <button
                onClick={() => setZoom((z) => Math.max(0.8, z - 0.1))}
                className="w-6 h-6 rounded-md hover:bg-surface border border-border/80 flex items-center justify-center text-ink-muted hover:text-ink font-semibold"
                title="减小字号"
              >
                A-
              </button>
              <button
                onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}
                className="w-6 h-6 rounded-md hover:bg-surface border border-border/80 flex items-center justify-center text-ink-muted hover:text-ink font-semibold"
                title="增大字号"
              >
                A+
              </button>
            </div>

            {paper.isInteractive && (
              <>
                <div className="w-px h-4 bg-border shrink-0" />
                <button
                  onClick={() => {
                    if (window.confirm("确定要重置所有作答和计时吗？")) {
                      setAnswers({})
                      setSubmitted(false)
                      setResult(null)
                      timer.reset()
                      timer.start()
                    }
                  }}
                  className="p-1 rounded-md text-ink-muted hover:text-ink hover:bg-surface border border-transparent hover:border-border transition-all shrink-0"
                  title="重置作答"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Dynamic Question Router */}
      <QuestionTypeRouter
        paper={paper}
        questions={questions}
        answers={answers}
        onAnswer={handleAnswer}
        mode={mode}
        highlightMode={highlightMode}
        highlights={highlights}
        onHighlight={handleHighlight}
        zoom={zoom}
        onWordClick={handleWordClick}
      />

      {/* Interactive submitted review card */}
      {submitted && result ? (
        <section className="rounded-[28px] border border-border bg-paper p-6 shadow-sm mt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink font-serif">作答评估结果</h2>
            <Button
              className="bg-accent text-white hover:bg-accent/90 rounded-full px-4"
              onPress={() => setShowResults(true)}
            >
              查看诊断明细
            </Button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div className="bg-surface py-3 rounded-xl border border-border/50">
              <div className="text-xl font-bold text-correct font-mono">{result.correct}</div>
              <div className="text-xs text-ink-muted mt-1 font-sans">答对题数</div>
            </div>
            <div className="bg-surface py-3 rounded-xl border border-border/50">
              <div className="text-xl font-bold text-wrong font-mono">{result.wrong}</div>
              <div className="text-xs text-ink-muted mt-1 font-sans">答错题数</div>
            </div>
            <div className="bg-surface py-3 rounded-xl border border-border/50">
              <div className="text-xl font-bold text-accent font-mono">
                {Math.round((result.correct / result.total) * 100)}%
              </div>
              <div className="text-xs text-ink-muted mt-1 font-sans">正确率</div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Floating Translucent Bottom Tray with Progress Indicator and Clay Orange buttons */}
      {paper.isInteractive && (
        <footer className="fixed bottom-4 left-4 right-4 md:left-1/2 md:right-auto md:w-[min(760px,calc(100%-32px))] md:-translate-x-1/2 z-[100] h-14 bg-paper/95 backdrop-blur-md text-ink border border-border/80 shadow-md rounded-2xl flex items-center justify-between px-4 font-sans answer-tray-shadow">
          <div className="flex-1 overflow-x-auto scrollbar-none mr-4">
            <div className="flex items-center gap-2 min-w-max">
              {questions.map((q) => {
                const ans = answers[q.id]
                const qNum = q.questionNumber || parseInt(q.id.split(':q')[1] || q.id.replace(/[^0-9]/g, '') || '1', 10)
                
                // Colors for submitted state vs unsubmitted state
                let stateCls = "text-ink-muted border-border hover:border-accent-300"
                if (submitted) {
                  const isCorrect = String(q.correctAnswer) === String(ans)
                  if (ans) {
                    stateCls = isCorrect
                      ? "bg-correct/10 text-correct border-correct/30 font-semibold"
                      : "bg-wrong/10 text-wrong border-wrong/30 font-semibold"
                  } else {
                    stateCls = "text-ink-muted border-dashed border-border"
                  }
                } else if (ans) {
                  stateCls = "bg-accent-bg text-accent border-accent/20 font-semibold"
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      const element = document.querySelector(`[data-qid="${qNum}"]`)
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                      }
                    }}
                    className={cn(
                      "inline-flex items-center justify-center w-8 h-8 rounded-full text-[0.75rem] font-mono border transition-all hover:scale-105",
                      stateCls
                    )}
                    title={`定位至第 ${qNum} 题`}
                  >
                    {qNum}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[0.72rem] text-ink-muted font-mono tabular-nums">
              {Object.keys(answers).length} / {questions.length} 已答
            </span>
            <Button
              size="sm"
              className="bg-accent text-white hover:bg-accent/90 rounded-full px-5 font-semibold transition-all shadow-xs"
              onPress={() => void handleSubmit()}
              isDisabled={submitted}
            >
              {submitted ? '已提交评估' : '交卷'}
            </Button>
          </div>
        </footer>
      )}

      {/* Popover Vocabulary definitions */}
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
                <div className="mb-1.5 flex items-baseline gap-2 justify-between">
                  <div className="flex items-baseline gap-2">
                    <div className="text-[0.88rem] font-bold text-ink font-sans mb-0.5">{dictResult.word}</div>
                    {dictResult.phonetic ? (
                      <span className="text-[0.7rem] text-ink-muted font-mono leading-none">
                        [{dictResult.phonetic}]
                      </span>
                    ) : null}
                  </div>
                  {/* Sound Trigger */}
                  <button
                    onClick={() => speakWord(dictResult.word)}
                    className="p-1 rounded hover:bg-surface text-ink-muted hover:text-ink transition-colors"
                    title="发音"
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                    </svg>
                  </button>
                </div>

                {dictResult.status === 'loading' ? (
                  <div className="text-[0.75rem] text-ink-muted py-1 flex items-center gap-1.5">
                    <span className="w-3 h-3 border border-accent border-t-transparent rounded-full animate-spin" />
                    正在查询释义...
                  </div>
                ) : null}

                {dictResult.meanings.map((meaning, index) => (
                  <div key={index} className="text-[0.78rem] leading-relaxed mb-1.5 last:mb-0">
                    <div className="flex items-start gap-2">
                      <span className="font-sans text-[0.65rem] font-bold text-accent px-1 py-0.2 bg-accent-50 rounded mt-0.5 leading-normal uppercase">
                        {meaning.posLabel || meaning.pos}
                      </span>
                      <span className="text-ink font-medium">{meaning.translation}</span>
                    </div>
                    {meaning.definition && meaning.definition !== meaning.translation && (
                      <div className="mt-0.5 pl-7 text-[0.7rem] text-ink-muted font-sans leading-normal italic">
                        {meaning.definition}
                      </div>
                    )}
                  </div>
                ))}

                {dictResult.status === 'success' && dictResult.meanings.length === 0 ? (
                  <div className="text-[0.75rem] text-ink-muted">未找到该单词的详细释义</div>
                ) : null}

                {dictResult.status === 'error' ? (
                  <div className="text-[0.75rem] text-ink-muted">查询失败，请检查网络或重试</div>
                ) : null}
              </Popover.Dialog>
            </Popover.Content>
          </Popover>
        )}
      </div>

      {/* Diagnostics details dialog */}
      <ResultsDialog
        open={showResults}
        onOpenChange={setShowResults}
        passages={[mockPassageForDialog]}
        answers={adaptedAnswersForDialog}
      />
    </div>
  )
}
