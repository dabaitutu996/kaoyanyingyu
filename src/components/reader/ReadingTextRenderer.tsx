'use client'

interface ReadingQuestion {
  id: string
  questionNumber: number
  stem: string
  options: Record<string, string> | null
}

interface ReadingTextRendererProps {
  passage: string
  questions: ReadingQuestion[]
  answers: Record<string, string>
  onAnswer: (questionId: string, letter: string) => void
}

export function ReadingTextRenderer({
  passage,
  questions,
  answers,
  onAnswer,
}: ReadingTextRendererProps) {
  return (
    <article className="flex flex-col gap-8">
      <section className="rounded-[28px] border border-border bg-paper p-6 text-[1.04rem] leading-8 text-ink shadow-sm whitespace-pre-wrap">
        {passage}
      </section>

      <section className="flex flex-col gap-4">
        {questions.map((question) => (
          <div key={question.id} className="rounded-3xl border border-border bg-paper p-5 shadow-sm">
            <p className="text-base font-medium text-ink">
              {question.questionNumber}. {question.stem}
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {question.options
                ? Object.entries(question.options).map(([letter, text]) => {
                    const active = answers[question.id] === letter
                    return (
                      <button
                        key={letter}
                        onClick={() => onAnswer(question.id, letter)}
                        className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
                          active
                            ? 'border-accent/20 bg-accent-bg text-accent'
                            : 'border-border bg-surface text-ink hover:border-accent/15 hover:bg-surface-hover'
                        }`}
                      >
                        <span className="mr-2 font-mono">{letter}.</span>
                        {text}
                      </button>
                    )
                  })
                : null}
            </div>
          </div>
        ))}
      </section>
    </article>
  )
}
