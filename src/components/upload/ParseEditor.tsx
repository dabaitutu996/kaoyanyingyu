'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { SECTIONS } from '@/lib/exam-set'

interface ParseEditorProps {
  paperId: string
  title: string
  section: string | null
  parsedData: Record<string, unknown> | null
  questions: Array<Record<string, unknown>>
}

export function ParseEditor({
  paperId,
  title,
  section,
  parsedData,
  questions,
}: ParseEditorProps) {
  const [draftTitle, setDraftTitle] = useState(title)
  const [draftSection, setDraftSection] = useState(section || 'reading_text_1')
  const [draftParsedData, setDraftParsedData] = useState(
    JSON.stringify(parsedData || {}, null, 2),
  )
  const [draftQuestions, setDraftQuestions] = useState(JSON.stringify(questions || [], null, 2))
  const [status, setStatus] = useState<string | null>(null)

  async function save() {
    setStatus('saving')

    const res = await fetch(`/api/papers/${paperId}/edit`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        title: draftTitle,
        section: draftSection,
        parsedData: JSON.parse(draftParsedData),
        questions: JSON.parse(draftQuestions),
      }),
    })

    setStatus(res.ok ? 'saved' : 'failed')
  }

  return (
    <section className="rounded-[28px] border border-border bg-paper p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Parse Editor</p>
          <h3 className="mt-2 text-xl font-semibold text-ink">人工修正结构</h3>
        </div>
        <Button onClick={() => void save()}>保存</Button>
      </div>

      <div className="grid gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-sm text-ink-light">标题</span>
          <input
            value={draftTitle}
            onChange={(event) => setDraftTitle(event.target.value)}
            className="rounded-xl border border-border px-3 py-2 text-sm"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm text-ink-light">Section</span>
          <select
            value={draftSection}
            onChange={(event) => setDraftSection(event.target.value)}
            className="rounded-xl border border-border px-3 py-2 text-sm"
          >
            {SECTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm text-ink-light">parsedData JSON</span>
          <textarea
            value={draftParsedData}
            onChange={(event) => setDraftParsedData(event.target.value)}
            className="min-h-[220px] rounded-2xl border border-border px-3 py-3 font-mono text-xs"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm text-ink-light">questions JSON</span>
          <textarea
            value={draftQuestions}
            onChange={(event) => setDraftQuestions(event.target.value)}
            className="min-h-[260px] rounded-2xl border border-border px-3 py-3 font-mono text-xs"
          />
        </label>
      </div>

      {status ? <p className="mt-4 text-sm text-ink-muted">{status}</p> : null}
    </section>
  )
}
