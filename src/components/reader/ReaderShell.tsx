'use client'

import { useEffect, useState } from 'react'
import { DictPanelDeep } from '@/components/reader/DictPanelDeep'
import { HistoryDrawer } from '@/components/reader/HistoryDrawer'
import { ParagraphTranslate } from '@/components/reader/ParagraphTranslate'
import { Button } from '@/components/ui/button'
import { QuestionTypeRouter } from '@/components/reader/QuestionTypeRouter'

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

  function handleAnswer(questionId: string, letter: string) {
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [questionId]: letter }))
  }

  async function handleSubmit() {
    if (!paper?.isInteractive) return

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
  }

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-ink-muted">加载中...</div>
  }

  if (!paper) {
    return <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-wrong">试卷未找到</div>
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 md:px-6">
      <header className="rounded-[28px] border border-border bg-paper p-6 shadow-sm">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Reader</p>
            <h1 className="mt-2 text-3xl font-semibold text-ink">{paper.title}</h1>
            <p className="mt-2 text-sm text-ink-light">
              {paper.year || '--'} · {paper.examType || '--'} · {paper.section || '--'}
            </p>
          </div>

          {paper.isInteractive ? (
            <div className="flex flex-wrap gap-2">
              <ParagraphTranslate />
              <DictPanelDeep />
              <Button variant="secondary" onClick={() => setAnswers({})}>
                清空答案
              </Button>
              <Button onClick={() => void handleSubmit()} disabled={submitted}>
                {submitted ? '已交卷' : '交卷'}
              </Button>
            </div>
          ) : null}
        </div>
      </header>

      <QuestionTypeRouter paper={paper} questions={questions} answers={answers} onAnswer={handleAnswer} />

      <HistoryDrawer />

      {submitted && result ? (
        <section className="rounded-[28px] border border-border bg-paper p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-ink">本次结果</h2>
          <p className="mt-3 text-sm text-ink-light">
            正确 {result.correct} / 错误 {result.wrong} / 共 {result.total}
          </p>
        </section>
      ) : null}
    </div>
  )
}
