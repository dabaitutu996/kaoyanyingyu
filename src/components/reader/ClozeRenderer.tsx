'use client'

interface ClozeQuestion {
  id: string
  questionNumber: number
  options: Record<string, string> | null
}

interface ClozeRendererProps {
  passage: string
  questions: ClozeQuestion[]
  answers: Record<string, string>
  onAnswer: (questionId: string, letter: string) => void
}

export function ClozeRenderer({
  passage,
  questions,
  answers,
  onAnswer,
}: ClozeRendererProps) {
  const parts = passage.split(/\[\[(\d+)\]\]/)
  const questionByNumber = new Map(questions.map((question) => [question.questionNumber, question]))

  return (
    <article className="rounded-[28px] border border-border bg-paper p-6 text-[1.02rem] leading-8 text-ink shadow-sm">
      {parts.map((part, index) => {
        if (index % 2 === 0) return <span key={index}>{part}</span>

        const questionNumber = Number(part)
        const question = questionByNumber.get(questionNumber)
        if (!question) return <span key={index}>____</span>

        return (
          <select
            key={index}
            value={answers[question.id] || ''}
            onChange={(event) => onAnswer(question.id, event.target.value)}
            className="mx-1 inline-block rounded-lg border border-border bg-accent-bg px-2 py-1 text-sm text-ink"
          >
            <option value="">{`(${questionNumber})`}</option>
            {question.options
              ? Object.entries(question.options).map(([letter, text]) => (
                  <option key={letter} value={letter}>
                    {letter}. {text}
                  </option>
                ))
              : null}
          </select>
        )
      })}
    </article>
  )
}
