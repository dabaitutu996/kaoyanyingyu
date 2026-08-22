'use client'

import Link from 'next/link'
import { FolderKanban, ArrowRight } from 'lucide-react'

interface ExamSetGroupProps {
  examSetKey: string
  count: number
}

export function ExamSetGroup({ examSetKey, count }: ExamSetGroupProps) {
  // Translate e.g., "2024_english_1" to "2024年 英语（一）"
  const formatKey = (key: string) => {
    const parts = key.split('_')
    const year = parts[0]
    const type = parts[1] === 'english' ? '英语' : parts[1]
    const num = parts[2] === '1' ? '（一）' : parts[2] === '2' ? '（二）' : ''
    return `${year}年 ${type}${num}`
  }

  return (
    <Link
      href={`/history?examSetKey=${encodeURIComponent(examSetKey)}`}
      className="group relative flex items-center justify-between rounded-card border border-border bg-paper p-5 transition-colors duration-200 hover:border-accent hover:bg-accent-bg"
    >
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-bg text-accent transition-colors group-hover:bg-accent group-hover:text-white">
          <FolderKanban className="h-5 w-5" />
        </div>
        <div>
          <div className="font-semibold text-ink transition-colors group-hover:text-accent">
            {formatKey(examSetKey)}
          </div>
          <div className="mt-1 text-xs text-ink-muted font-medium">
            共参与答题 <strong className="text-ink-light font-mono">{count}</strong> 次
          </div>
        </div>
      </div>
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-hover text-ink-muted transition-colors group-hover:bg-accent-bg group-hover:text-accent">
        <ArrowRight className="h-4 w-4" />
      </div>
    </Link>
  )
}
