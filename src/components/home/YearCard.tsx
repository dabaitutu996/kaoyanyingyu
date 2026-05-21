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
    <section className="double-shell">
      <div className="double-core p-6 md:p-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              {examType === 'english_1' ? 'English I' : 'English II'}
            </div>
            <h2 className="mt-3 text-[2.2rem] leading-none font-semibold text-ink">{year}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-ink-light">
              选择任一 section 直接进入。状态会根据你的最近进度实时更新。
            </p>
          </div>
          {isNew ? (
            <span className="eyebrow self-start md:self-auto">New Release</span>
          ) : (
            <span className="rounded-full bg-white/60 px-4 py-2 text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              Official Set
            </span>
          )}
        </header>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {papers.map((paper) => {
            if (!paper.section) return null
            const meta = statusMeta[paper.status]
            return (
              <Link
                key={paper.id}
                href={`/reader/${year}/${examPath}/${paper.section}`}
                className="double-shell group p-[6px] transition duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1"
              >
                <div className="double-core flex h-full min-h-[148px] flex-col justify-between p-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-base font-semibold text-ink">{sectionLabel(paper.section as Section)}</span>
                    <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                  </div>
                  <div className="space-y-3">
                    <div className="text-xs uppercase tracking-[0.2em] text-ink-muted">
                      {paper.isInteractive ? meta.label : 'Read Only'}
                    </div>
                    <div className="flex items-center justify-between text-sm text-ink-light">
                      <span>{paper.isInteractive ? '进入答题工作台' : '进入参考内容'}</span>
                      <span className="text-accent transition duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1">
                        ↗
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
