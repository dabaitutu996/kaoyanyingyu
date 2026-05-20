'use client'

import { useEffect, useState } from 'react'
import { ExportDialog } from '@/components/wordbook/ExportDialog'
import { WordList } from '@/components/wordbook/WordList'

export default function WordbookPage() {
  const [entries, setEntries] = useState<Array<{ word: string; note: string | null; sourceContext: string | null }>>([])

  async function load() {
    const res = await fetch('/api/wordbook')
    const data = await res.json()
    setEntries(data.entries || [])
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      void load()
    }, 0)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 md:px-6">
      <div className="space-y-3">
        <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Wordbook</p>
        <h1 className="text-3xl font-semibold text-ink">生词本</h1>
      </div>

      <ExportDialog />
      <WordList
        entries={entries}
        onDelete={(word) => {
          void fetch(`/api/wordbook?word=${encodeURIComponent(word)}`, { method: 'DELETE' }).then(() => load())
        }}
      />
    </div>
  )
}
