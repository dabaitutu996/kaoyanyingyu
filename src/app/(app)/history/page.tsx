'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AttemptDetail } from '@/components/history/AttemptDetail'
import { ExamSetGroup } from '@/components/history/ExamSetGroup'
import { SyncConflictBanner } from '@/components/shared/SyncConflictBanner'

export default function HistoryPage() {
  const searchParams = useSearchParams()
  const examSetKey = searchParams.get('examSetKey')
  const [groups, setGroups] = useState<Array<{ examSetKey: string; count: number }>>([])
  const [items, setItems] = useState<Array<{
    session: { id: string; submittedAt: string | null; correctCount: number | null; wrongCount: number | null }
    paper: { title: string; section: string | null }
  }>>([])

  useEffect(() => {
    fetch('/api/history')
      .then((res) => res.json())
      .then((data) => setGroups(data.groups || []))
  }, [])

  useEffect(() => {
    if (!examSetKey) return

    const timer = setTimeout(() => {
      fetch(`/api/history/${encodeURIComponent(examSetKey)}`)
        .then((res) => res.json())
        .then((data) => setItems(data.items || []))
    }, 0)

    return () => clearTimeout(timer)
  }, [examSetKey])

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
      <div className="space-y-3">
        <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">History</p>
        <h1 className="text-3xl font-semibold text-ink">答题历史</h1>
      </div>

      <SyncConflictBanner />

      <div className="grid gap-4 md:grid-cols-2">
        {groups.map((group) => (
          <ExamSetGroup key={group.examSetKey} examSetKey={group.examSetKey} count={group.count} />
        ))}
      </div>

      {examSetKey ? <AttemptDetail items={items} /> : null}
    </div>
  )
}
