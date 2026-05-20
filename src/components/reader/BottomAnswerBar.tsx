import type { Question } from "@/data/sample-data"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface BottomAnswerBarProps {
  questions: Question[]
  answers: Record<number, string>
  onSubmit: () => void
}

export function BottomAnswerBar({ questions, answers, onSubmit }: BottomAnswerBarProps) {
  const answered = questions.filter((q) => answers[q.id]).length

  return (
    <footer className="fixed bottom-3 left-3 right-3 md:left-1/2 md:right-auto md:w-[min(760px,calc(100%-32px))] md:-translate-x-1/2 z-[100] h-12 bg-command text-command-text answer-tray-shadow rounded-2xl flex items-center px-3 gap-2 font-sans">
      <div className="flex-1 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 min-w-max">
          {questions.map((q) => {
            const ans = answers[q.id]
            return (
              <span
                key={q.id}
                className={cn(
                  "inline-flex items-center gap-1 text-[0.72rem] font-mono px-2 py-1 rounded-full whitespace-nowrap border",
                  ans
                    ? "bg-accent-bg text-accent border-accent/15"
                    : "text-ink-muted border-transparent"
                )}
              >
                <span className="font-semibold">{q.id}</span>
                <span>-</span>
                <span className={cn(ans ? "text-accent font-semibold" : "text-ink-muted")}>
                  {ans || "\u2013"}
                </span>
              </span>
            )
          })}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-2">
        <span className="text-[0.68rem] text-ink-muted font-mono tabular-nums">
          {answered}/{questions.length}
        </span>
        <Button size="sm" variant="secondary" onClick={onSubmit}>
          交卷
        </Button>
      </div>
    </footer>
  )
}
