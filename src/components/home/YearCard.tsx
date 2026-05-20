'use client'

import Link from 'next/link'
import { sectionLabel, type ExamType, type Section } from '@/lib/exam-set'

interface PaperItem {
  id: string
  section: string | null
  isInteractive: boolean
  status: 'untouched' | 'in_progress' | 'completed'
}

interface YearCardProps {
  year: number
  examType: ExamType
  isNew: boolean
  papers: PaperItem[]
}

const statusMeta: Record<PaperItem['status'], { label: string; dot: string }> = {
  untouched: { label: '未开始', dot: 'bg-border' },
  in_progress: { label: '进行中', dot: 'bg-accent' },
  completed: { label: '已完成', dot: 'bg-correct' },
}

export function YearCard({ year, examType, isNew, papers }: YearCardProps) {
  const examPath = examType.replace('english_', 'english-')

  return (
    <section className="rounded-[28px] border border-border bg-paper p-5 shadow-sm md:p-6">
      <header className="mb-5 flex items-center justify-between gap-4">
        <div>
          <div className="font-sans text-sm text-ink-muted">{examType === 'english_1' ? '英语一' : '英语二'}</div>
          <h2 className="text-2xl font-semibold text-ink">{year} 年真题</h2>
        </div>
        {isNew ? (
          <span className="rounded-full border border-accent/15 bg-accent-bg px-3 py-1 font-sans text-xs text-accent">
            近 30 天录入
          </span>
        ) : null}
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {papers.map((paper) => {
          if (!paper.section) return null
          const meta = statusMeta[paper.status]
          return (
            <Link
              key={paper.id}
              href={`/reader/${year}/${examPath}/${paper.section}`}
              className="rounded-2xl border border-border bg-surface p-4 transition hover:border-accent/15 hover:bg-accent-bg/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-sm font-medium text-ink">{sectionLabel(paper.section as Section)}</span>
                <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
              </div>
              <div className="mt-3 text-xs text-ink-muted">{paper.isInteractive ? meta.label : '只读部分'}</div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
