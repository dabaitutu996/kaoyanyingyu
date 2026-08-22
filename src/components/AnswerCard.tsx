import type { Passage } from "@/data/sample-data"
import { Button } from "@heroui/react"
import { cn } from "@/lib/utils"

interface AnswerCardProps {
  passages: Passage[]
  answers: Record<number, string>
  currentPassage: number
  onJumpToQuestion: (qid: number) => void
  onSubmit: () => void
}

export function AnswerCard({
  passages,
  answers,
  onJumpToQuestion,
  onSubmit,
}: AnswerCardProps) {
  const total = passages.reduce((n, p) => n + p.questions.length, 0)
  const answered = Object.keys(answers).length

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <span className="font-sans text-[0.78rem] font-semibold text-ink">答题卡</span>
        <span className="text-[0.68rem] font-mono text-ink-muted tabular-nums">
          {answered}/{total}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3">
        {passages.map((p) => (
          <div key={p.id} className="mb-4">
            <div className="font-sans text-[0.65rem] uppercase tracking-[0.1em] text-ink-muted mb-2 font-medium">
              {p.title}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {p.questions.map((q) => {
                const ans = answers[q.id]
                return (
                  <Button
                    key={q.id}
                    className={cn(
                      "w-9 h-9 border border-border rounded-lg flex flex-col items-center justify-center text-xs transition-all font-sans hover:border-accent/40 hover:bg-accent-bg/50",
                      ans && "bg-accent-bg border-accent/40"
                    )}
                    onPress={() => onJumpToQuestion(q.id)}
                    aria-label={`Question ${q.id}: ${ans || "unanswered"}`}
                  >
                    <span className="font-semibold text-[0.72rem] leading-none">{q.id}</span>
                    <span
                      className={cn(
                        "text-[0.6rem] leading-none mt-0.5",
                        ans ? "text-accent font-semibold" : "text-ink-faint"
                      )}
                    >
                      {ans || "\u2013"}
                    </span>
                  </Button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="px-4 py-3 border-t border-border">
        <Button className="w-full" onPress={onSubmit} variant="primary">
          交卷 / Submit
        </Button>
      </div>
    </div>
  )
}
