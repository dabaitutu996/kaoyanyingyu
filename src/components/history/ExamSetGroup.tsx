'use client'

import Link from 'next/link'

interface ExamSetGroupProps {
  examSetKey: string
  count: number
}

export function ExamSetGroup({ examSetKey, count }: ExamSetGroupProps) {
  return (
    <Link
      href={`/history?examSetKey=${encodeURIComponent(examSetKey)}`}
      className="block rounded-2xl border border-border bg-paper p-4 shadow-sm"
    >
      <div className="font-medium text-ink">{examSetKey}</div>
      <div className="mt-1 text-sm text-ink-light">{count} 次提交</div>
    </Link>
  )
}
