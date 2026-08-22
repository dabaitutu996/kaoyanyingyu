'use client'

import { useEffect, useState } from 'react'
import { ExportDialog } from '@/components/wordbook/ExportDialog'
import { WordList } from '@/components/wordbook/WordList'

export default function WordbookPage() {
  const [entries, setEntries] = useState<Array<{ word: string; note: string | null; sourceContext: string | null }>>([])

  async function load() {
    try {
      const res = await fetch('/api/wordbook')
      const data = await res.json()
      setEntries(data.entries || [])
    } catch {
      setEntries([])
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      void load()
    }, 0)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 md:px-6">
      <div>
        <span className="eyebrow">Vocabulary Book</span>
        <h1 className="text-3xl font-bold tracking-tight text-ink mt-2">我的生词本</h1>
        <p className="text-sm text-ink-muted mt-1">
          记录在真题阅读中标记的词汇，支持英美真人发音与Anki导出。
        </p>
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
