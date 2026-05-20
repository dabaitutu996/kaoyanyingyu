'use client'

interface AttemptDetailProps {
  items: Array<{
    session: {
      id: string
      submittedAt: string | null
      correctCount: number | null
      wrongCount: number | null
    }
    paper: {
      title: string
      section: string | null
    }
  }>
}

export function AttemptDetail({ items }: AttemptDetailProps) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <div key={item.session.id} className="rounded-2xl border border-border bg-paper p-4 shadow-sm">
          <div className="font-medium text-ink">{item.paper.title}</div>
          <div className="mt-1 text-sm text-ink-light">{item.paper.section}</div>
          <div className="mt-2 text-xs text-ink-muted">
            正确 {item.session.correctCount ?? 0} / 错误 {item.session.wrongCount ?? 0} / {item.session.submittedAt || '--'}
          </div>
        </div>
      ))}
    </div>
  )
}
