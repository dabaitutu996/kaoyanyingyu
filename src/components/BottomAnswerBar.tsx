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
    <footer className="fixed bottom-0 left-0 right-0 z-[100] h-12 bg-command text-command-text border-t border-white/10 flex items-center px-4 gap-2">
      <div className="flex-1 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1.5 min-w-max">
          {questions.map((q) => {
            const ans = answers[q.id]
            return (
              <span
                key={q.id}
                className={cn(
                  "inline-flex items-center gap-1 text-[0.72rem] font-mono px-2 py-1 rounded-md whitespace-nowrap",
                  ans
                    ? "bg-accent/20 text-accent-light"
                    : "text-[#78716c]"
                )}
              >
                <span className="font-semibold">{q.id}</span>
                <span>-</span>
                <span className={cn(ans ? "text-white font-semibold" : "text-[#57534e]")}>
                  {ans || "\u2013"}
                </span>
              </span>
            )
          })}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-2">
        <span className="text-[0.68rem] text-[#78716c] font-mono tabular-nums">
          {answered}/{questions.length}
        </span>
        <Button size="sm" onClick={onSubmit}>
          交卷
        </Button>
      </div>
    </footer>
  )
}
