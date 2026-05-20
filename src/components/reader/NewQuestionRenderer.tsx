'use client'

interface NewQuestion {
  id: string
  questionNumber: number
  stem: string
}

interface NewQuestionRendererProps {
  questions: NewQuestion[]
  candidates: Record<string, string>
  answers: Record<string, string>
  onAnswer: (questionId: string, letter: string) => void
}

export function NewQuestionRenderer({
  questions,
  candidates,
  answers,
  onAnswer,
}: NewQuestionRendererProps) {
  const letters = Object.keys(candidates)

  return (
    <article className="flex flex-col gap-6">
      <section className="rounded-[28px] border border-border bg-paper p-5 shadow-sm">
        <p className="mb-3 font-sans text-sm font-medium text-ink">候选句子（A-G）</p>
        <ul className="space-y-2 text-sm leading-7 text-ink-light">
          {Object.entries(candidates).map(([letter, text]) => (
            <li key={letter}>
              <span className="mr-2 font-mono font-semibold text-accent">{letter}.</span>
              {text}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        {questions.map((question) => (
          <div key={question.id} className="rounded-3xl border border-border bg-paper p-5 shadow-sm">
            <p className="text-sm leading-7 text-ink">{question.stem}</p>
            <div className="mt-3">
              <select
                value={answers[question.id] || ''}
                onChange={(event) => onAnswer(question.id, event.target.value)}
                className="rounded-xl border border-border bg-surface px-3 py-2 text-sm"
              >
                <option value="">选择答案</option>
                {letters.map((letter) => (
                  <option key={letter} value={letter}>
                    {letter}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </section>
    </article>
  )
}
