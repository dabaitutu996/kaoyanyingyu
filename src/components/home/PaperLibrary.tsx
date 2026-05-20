'use client'

import { useEffect, useState } from 'react'
import { ContinueLastCard } from '@/components/home/ContinueLastCard'
import { ExamTabs } from '@/components/home/ExamTabs'
import { YearCard } from '@/components/home/YearCard'
import { CheckinIcon } from '@/components/checkin/CheckinIcon'
import type { ExamType } from '@/lib/exam-set'

interface YearGroup {
  year: number
  isNew: boolean
  papers: Array<{
    id: string
    section: string | null
    isInteractive: boolean
    status: 'untouched' | 'in_progress' | 'completed'
  }>
}

interface PaperLibraryProps {
  defaultExam: ExamType
}

export function PaperLibrary({ defaultExam }: PaperLibraryProps) {
  const [exam, setExam] = useState<ExamType>(() => {
    if (typeof window !== 'undefined') {
      const cached = window.localStorage.getItem('exam_tab')
      if (cached === 'english_1' || cached === 'english_2') {
        return cached
      }
    }

    return defaultExam
  })
  const [years, setYears] = useState<YearGroup[]>([])
  const [last, setLast] = useState<{
    year: number | null
    examType: string | null
    section: string | null
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    window.localStorage.setItem('exam_tab', exam)

    fetch(`/api/papers?exam_type=${exam}`)
      .then((res) => res.json())
      .then((data) => setYears(data.years || []))
      .catch(() => setYears([]))
      .finally(() => setLoading(false))
  }, [exam])

  useEffect(() => {
    fetch('/api/me/last-attempt')
      .then((res) => res.json())
      .then((data) => setLast(data.last))
      .catch(() => setLast(null))
  }, [])

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Paper Library</p>
            <h1 className="text-3xl font-semibold text-ink md:text-4xl">试卷库</h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-ink-light">
              先按年份挑一套，再进入对应 section。当前 V1 先完成登录、题库入口和阅读器基本迁移。
            </p>
          </div>
          <CheckinIcon />
        </div>
      </div>

      <ExamTabs
        value={exam}
        onChange={(value) => {
          setLoading(true)
          setExam(value)
        }}
      />
      <ContinueLastCard last={last} />

      {loading ? (
        <div className="rounded-3xl border border-border bg-paper p-8 text-sm text-ink-muted">加载中...</div>
      ) : years.length === 0 ? (
        <div className="rounded-3xl border border-border bg-paper p-8 text-sm text-ink-muted">
          当前还没有录入该科目的官方试题。
        </div>
      ) : (
        years.map((group) => (
          <YearCard
            key={`${exam}-${group.year}`}
            year={group.year}
            examType={exam}
            isNew={group.isNew}
            papers={group.papers}
          />
        ))
      )}
    </div>
  )
}
