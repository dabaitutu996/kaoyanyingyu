'use client'

import { ClozeRenderer } from '@/components/reader/ClozeRenderer'
import { NewQuestionRenderer } from '@/components/reader/NewQuestionRenderer'
import { ReadOnlySection } from '@/components/reader/ReadOnlySection'
import { ReadingTextRenderer } from '@/components/reader/ReadingTextRenderer'

interface RouterPaper {
  section: string | null
  parsedData: {
    passage?: string
    candidates?: Record<string, string>
    referenceText?: string
  } | null
}

interface RouterQuestion {
  id: string
  questionNumber: number
  questionType: string
  stem: string
  options: Record<string, string> | null
}

interface QuestionTypeRouterProps {
  paper: RouterPaper
  questions: RouterQuestion[]
  answers: Record<string, string>
  onAnswer: (questionId: string, letter: string) => void
}

export function QuestionTypeRouter({
  paper,
  questions,
  answers,
  onAnswer,
}: QuestionTypeRouterProps) {
  const passage = paper.parsedData?.passage || ''

  if (paper.section?.startsWith('reading_text_')) {
    return (
      <ReadingTextRenderer
        passage={passage}
        questions={questions}
        answers={answers}
        onAnswer={onAnswer}
      />
    )
  }

  if (paper.section === 'cloze') {
    return (
      <ClozeRenderer
        passage={passage}
        questions={questions}
        answers={answers}
        onAnswer={onAnswer}
      />
    )
  }

  if (paper.section === 'new_question') {
    return (
      <NewQuestionRenderer
        questions={questions}
        candidates={paper.parsedData?.candidates || {}}
        answers={answers}
        onAnswer={onAnswer}
      />
    )
  }

  if (paper.section === 'translation' || paper.section === 'writing') {
    return (
      <ReadOnlySection
        passage={passage}
        referenceText={paper.parsedData?.referenceText || null}
        kind={paper.section}
      />
    )
  }

  return (
    <div className="rounded-3xl border border-border bg-paper p-6 text-sm text-wrong shadow-sm">
      未识别的 section: {paper.section || 'unknown'}
    </div>
  )
}
