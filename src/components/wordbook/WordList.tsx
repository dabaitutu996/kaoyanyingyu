'use client'

import { Button } from '@/components/ui/button'

interface WordListProps {
  entries: Array<{ word: string; note: string | null; sourceContext: string | null }>
  onDelete: (word: string) => void
}

export function WordList({ entries, onDelete }: WordListProps) {
  return (
    <div className="grid gap-3">
      {entries.map((entry) => (
        <div key={entry.word} className="rounded-2xl border border-border bg-paper p-4 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-lg font-semibold text-ink">{entry.word}</div>
              {entry.note ? <div className="mt-1 text-sm text-ink-light">{entry.note}</div> : null}
              {entry.sourceContext ? <div className="mt-2 text-xs text-ink-muted">{entry.sourceContext}</div> : null}
            </div>
            <Button variant="secondary" onClick={() => onDelete(entry.word)}>
              删除
            </Button>
          </div>
        </div>
      ))}
      {entries.length === 0 ? <p className="text-sm text-ink-muted">暂时没有生词。</p> : null}
    </div>
  )
}
