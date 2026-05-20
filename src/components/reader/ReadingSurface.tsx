import { useCallback, useRef, useState } from "react"
import type { Passage, Sentence, Question, AnnotationSpan, AnnotationRole } from "@/data/sample-data"
import { cn } from "@/lib/utils"

interface ReadingSurfaceProps {
  passage: Passage
  passageIdx: number
  mode: "practice" | "exam"
  answers: Record<number, string>
  onAnswer: (qid: number, letter: string) => void
  onWordClick: (word: string, rect: DOMRect) => void
  highlightMode: string | null
  highlights: Record<string, string>
  onHighlight: (key: string, cls: string) => void
  containerRef: React.RefObject<HTMLDivElement | null>
  zoom: number
}

const ROLE_COLORS: Record<AnnotationRole, { bg: string; border: string }> = {
  subject: { bg: "bg-[#fecaca]", border: "border-l-[#ef4444]" },
  predicate: { bg: "bg-[#bfdbfe]", border: "border-l-[#3b82f6]" },
  object: { bg: "bg-[#fed7aa]", border: "border-l-[#f97316]" },
  clause: { bg: "bg-[#bbf7d0]", border: "border-l-[#22c55e]" },
  modifier: { bg: "bg-[#f5f5f4]", border: "border-l-[#a8a29e]" },
}

function tokenize(text: string): string[] {
  const tokens: string[] = []
  let current = ""
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (" ,.;:!?\u201c\u201d'\"()\u2014\u2013\u2018\u2019".includes(c)) {
      if (current) tokens.push(current)
      tokens.push(c)
      current = ""
    } else {
      current += c
    }
  }
  if (current) tokens.push(current)
  return tokens
}

function getAnnotationForWord(
  wordIdx: number,
  annotations: AnnotationSpan[]
): AnnotationSpan | null {
  let best: AnnotationSpan | null = null
  let bestSize = Infinity
  for (const a of annotations) {
    if (wordIdx >= a.start && wordIdx < a.end) {
      const size = a.end - a.start
      if (size < bestSize) {
        bestSize = size
        best = a
      }
    }
  }
  return best
}

interface TokenGroup {
  role: AnnotationRole | null
  label: string | null
  words: string[]
  wordIndices: number[]
  isFirstInSpan: boolean
}

function buildTokenGroups(
  tokens: string[],
  annotations: AnnotationSpan[]
): TokenGroup[] {
  const groups: TokenGroup[] = []
  let wordIdx = 0
  let i = 0

  while (i < tokens.length) {
    const tok = tokens[i]
    const isWord = !/^[\s,.;:!?\u201c\u201d'"\u2018\u2019\u2014\u2013()]+$/.test(tok)

    if (isWord) {
      const ann = getAnnotationForWord(wordIdx, annotations)
      const role = ann?.role ?? null
      const label = ann?.label ?? null

      const lastGroup = groups[groups.length - 1]
      if (lastGroup && lastGroup.role === role && lastGroup.label === label) {
        lastGroup.words.push(tok)
        lastGroup.wordIndices.push(wordIdx)
      } else {
        groups.push({
          role,
          label,
          words: [tok],
          wordIndices: [wordIdx],
          isFirstInSpan: ann != null,
        })
      }
      wordIdx++
    } else {
      const lastGroup = groups[groups.length - 1]
      if (lastGroup) {
        lastGroup.words.push(tok)
      }
    }
    i++
  }

  return groups
}

export function ReadingSurface({
  passage,
  passageIdx,
  mode,
  answers,
  onAnswer,
  onWordClick,
  highlightMode,
  highlights,
  onHighlight,
  containerRef,
  zoom,
}: ReadingSurfaceProps) {
  const paperRef = useRef<HTMLDivElement>(null)
  const [annotatedSentence, setAnnotatedSentence] = useState<number | null>(null)
  const [showDetail, setShowDetail] = useState(false)

  const handleMouseUp = useCallback(() => {
    if (!highlightMode) return
    const sel = window.getSelection()
    if (!sel || !sel.rangeCount || sel.isCollapsed) return
    const range = sel.getRangeAt(0)
    const container = containerRef.current
    if (!container || !container.contains(range.commonAncestorContainer)) return
    const text = sel.toString().trim()
    if (!text) return
    const key = passageIdx + "::" + text
    onHighlight(key, highlightMode)
    sel.removeAllRanges()
  }, [highlightMode, passageIdx, onHighlight, containerRef])

  const handleSentenceClick = useCallback(
    (si: number, s: Sentence) => {
      if (!s.breakdown) return
      if (annotatedSentence === si) {
        setAnnotatedSentence(null)
        setShowDetail(false)
      } else {
        setAnnotatedSentence(si)
        setShowDetail(false)
      }
    },
    [annotatedSentence]
  )

  const renderAnnotatedSentence = (s: Sentence) => {
    if (!s.annotations || !s.breakdown) return null
    const tokens = tokenize(s.text)
    const groups = buildTokenGroups(tokens, s.annotations)

    return (
      <span className="inline">
        {groups.map((g, gi) => {
          const role = g.role
          const colors = role ? ROLE_COLORS[role] : null
          const hasBorder = role && g.isFirstInSpan

          const wordSpans = g.words.map((w, wi) => {
            const clean = w.replace(/[^a-zA-Z'-]/g, "")
            const lower = clean.toLowerCase()
            const globalWordIdx = g.wordIndices[wi]
            const hlKey = passageIdx + "::" + globalWordIdx
            const hlCls = highlights[hlKey]

            if (clean.length > 2) {
              return (
                <span
                  key={wi}
                  className={cn(
                    "rounded-sm transition-colors hover:bg-accent/10 cursor-pointer underline decoration-accent/25 decoration-dotted underline-offset-3",
                    hlCls === "hl-yellow" && "bg-hl-yellow",
                    hlCls === "hl-green" && "bg-hl-green",
                    hlCls === "hl-pink" && "bg-hl-pink"
                  )}
                  data-word={lower}
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation()
                    onWordClick(lower, e.currentTarget.getBoundingClientRect())
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      e.stopPropagation()
                      onWordClick(lower, e.currentTarget.getBoundingClientRect())
                    }
                  }}
                >
                  {w}
                </span>
              )
            }
            return <span key={wi}>{w}</span>
          })

          if (!role) {
            return <span key={gi}>{wordSpans}</span>
          }

          return (
            <span
              key={gi}
              className={cn(
                colors!.bg,
                hasBorder && `border-l-2 ${colors!.border} pl-0.5`,
                "rounded-sm"
              )}
            >
              {wordSpans}
            </span>
          )
        })}
      </span>
    )
  }

  const renderPlainSentence = (s: Sentence) => {
    return tokenize(s.text).map((w, wi) => {
      const clean = w.replace(/[^a-zA-Z'-]/g, "")
      const lower = clean.toLowerCase()
      if (clean.length > 2) {
        const hlKey = passageIdx + "::" + w
        const hlCls = highlights[hlKey]
        return (
          <span
            key={wi}
            className={cn(
              "rounded-sm transition-colors hover:bg-accent/10 cursor-pointer underline decoration-accent/25 decoration-dotted underline-offset-3",
              hlCls === "hl-yellow" && "bg-hl-yellow",
              hlCls === "hl-green" && "bg-hl-green",
              hlCls === "hl-pink" && "bg-hl-pink"
            )}
            data-word={lower}
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation()
              onWordClick(lower, e.currentTarget.getBoundingClientRect())
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                e.stopPropagation()
                onWordClick(lower, e.currentTarget.getBoundingClientRect())
              }
            }}
          >
            {w}
          </span>
        )
      }
      return <span key={wi}>{w}</span>
    })
  }

  return (
    <main
      className="flex-1 flex justify-center overflow-y-auto bg-transparent pb-16"
      onMouseUp={handleMouseUp}
    >
      <div className="w-full max-w-[760px] px-3 py-5 md:px-8 md:py-9">
        <div
          ref={paperRef}
          className="bg-paper paper-shadow rounded-[18px] relative border border-white/80 origin-top"
          style={{
            padding: "clamp(28px, 4vw, 56px) clamp(24px, 5vw, 64px)",
            transform: `scale(${zoom})`,
            marginBottom: `${(zoom - 1) * 720}px`,
          }}
        >
          <div className="text-center mb-8 pb-5 border-b border-border relative">
            <div className="text-[1.02rem] font-bold tracking-[0.06em] mb-1 text-ink">
              2025年全国硕士研究生入学统一考试
            </div>
            <div className="text-[0.82rem] text-ink-light mb-2.5">
              英语（一）试题 · 阅读理解部分
            </div>
            <div className="text-[0.72rem] text-ink-muted flex flex-wrap gap-x-4 gap-y-1 justify-center font-sans max-w-[560px] mx-auto">
              <span className="font-semibold text-ink-light">Section II</span>
              <span className="font-semibold text-ink-light">Part A</span>
              <span>
                Directions: Read the following four texts. Answer the questions
                below each text by choosing A, B, C, or D.
              </span>
            </div>
          </div>

          <div ref={containerRef}>
            <div className="mb-8">
              <h2 className="text-[0.95rem] font-bold mb-4 pb-2 border-b border-border/70 text-ink">
                {passage.heading}
              </h2>
              <div className="text-justify indent-[2em] mb-7 leading-[1.86] text-[0.94rem] text-ink">
                {passage.sentences.map((s, si) => (
                  <span key={si}>
                    <span
                      className={cn(
                        "rounded-sm transition-colors px-0 py-px inline",
                        s.breakdown && "hover:bg-accent/5 cursor-pointer",
                        annotatedSentence === si && "bg-transparent"
                      )}
                      onClick={() => handleSentenceClick(si, s)}
                    >
                      {annotatedSentence === si && s.annotations
                        ? renderAnnotatedSentence(s)
                        : renderPlainSentence(s)}
                    </span>{" "}
                    {annotatedSentence === si && s.breakdown && (
                      <div className="block my-3 mx-0 text-left border-l-2 border-accent/20 pl-3 py-1 bg-surface/45 rounded-r-xl">
                        <div className="text-[0.82rem] leading-relaxed text-ink-light mb-2">
                          {s.breakdown.translation}
                        </div>
                        <button
                          type="button"
                          className="text-[0.72rem] text-accent hover:text-accent-hover font-sans font-medium"
                          onClick={(e) => {
                            e.stopPropagation()
                            setShowDetail((d) => !d)
                          }}
                        >
                          {showDetail ? "收起解析 ▲" : "详细解析 ▼"}
                        </button>
                        {showDetail && (
                          <div className="mt-3 p-4 bg-paper rounded-xl border border-border/80 space-y-3 shadow-xs">
                            <div>
                              <div className="font-sans text-[0.68rem] uppercase tracking-[0.1em] text-ink-muted mb-1.5 font-medium">
                                句子主干
                              </div>
                              <div className="text-[0.82rem] leading-relaxed text-ink">
                                {s.breakdown.trunk}
                              </div>
                            </div>
                            <div>
                              <div className="font-sans text-[0.68rem] uppercase tracking-[0.1em] text-ink-muted mb-1.5 font-medium">
                                从句 / 成分
                              </div>
                              <div className="space-y-1">
                                {s.breakdown.clauses.map((c, i) => (
                                  <div key={i} className="text-[0.78rem] flex gap-2">
                                    <span className="text-accent font-medium min-w-[56px] font-sans text-[0.68rem]">
                                      {c.tag}
                                    </span>
                                    <span className="text-ink-light">{c.text}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div>
                              <div className="font-sans text-[0.68rem] uppercase tracking-[0.1em] text-ink-muted mb-1.5 font-medium">
                                重点词汇
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {s.breakdown.vocab.map((v, i) => (
                                  <span
                                    key={i}
                                    className="inline-flex items-center gap-1.5 text-[0.75rem] bg-paper px-2 py-0.5 rounded-lg border border-border"
                                  >
                                    <span className="font-semibold text-ink">{v.word}</span>
                                    <span className="text-ink-muted">{v.meaning}</span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              {passage.questions.map((q) => (
                <QuestionBlock
                  key={q.id}
                  question={q}
                  mode={mode}
                  selected={answers[q.id]}
                  onSelect={onAnswer}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="h-14" />
      </div>
    </main>
  )
}

function QuestionBlock({
  question,
  mode,
  selected,
  onSelect,
}: {
  question: Question
  mode: "practice" | "exam"
  selected?: string
  onSelect: (qid: number, letter: string) => void
}) {
  const q = question
  return (
    <div
      data-qid={q.id}
      className="px-4 py-3.5 rounded-xl bg-paper border border-border/70 hover:border-border transition-colors"
    >
      <div className="font-bold text-[0.88rem] mb-2 text-ink">{q.id}.</div>
      <div className="mb-3 text-[0.88rem] leading-relaxed text-ink">{q.stem}</div>
      <div className="space-y-1.5">
        {q.options.map((o) => {
          const isSelected = selected === o.letter
          const isCorrect = o.letter === q.answer
          let cls =
            "w-full px-3.5 py-2 rounded-lg cursor-pointer transition-all flex items-start gap-2.5 text-left text-[0.84rem] border border-transparent hover:bg-surface hover:border-border"

          if (mode === "practice" && isSelected) {
            if (isCorrect) {
              cls += " bg-correct-bg border-correct text-correct-text font-medium"
            } else {
              cls += " bg-wrong-bg border-wrong text-wrong-text font-medium"
            }
          } else if (mode === "practice" && !isSelected && selected) {
            if (isCorrect) {
              cls += " bg-correct-bg/50 border-correct/30 text-correct-text"
            }
          } else if (isSelected) {
            cls += " bg-accent-bg border-accent text-accent font-medium"
          }

          return (
            <button
              type="button"
              key={o.letter}
              className={cls}
              onClick={() => onSelect(q.id, o.letter)}
              aria-pressed={isSelected}
              aria-label={`${q.id} ${o.letter}. ${o.text}`}
            >
              <span
                className={cn(
                  "font-semibold min-w-[20px] text-[0.82rem]",
                  isSelected ? "text-accent" : "text-ink-muted",
                  mode === "practice" && isSelected && isCorrect && "text-correct-text",
                  mode === "practice" && isSelected && !isCorrect && "text-wrong-text"
                )}
              >
                {o.letter}
              </span>
              <span>{o.text}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
