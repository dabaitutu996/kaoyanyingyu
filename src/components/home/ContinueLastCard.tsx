'use client'

import Link from 'next/link'
import { sectionLabel, type Section } from '@/lib/exam-set'

interface ContinueLastCardProps {
  last: {
    year: number | null
    examType: string | null
    section: string | null
  } | null
}

export function ContinueLastCard({ last }: ContinueLastCardProps) {
  if (!last?.year || !last.examType || !last.section) return null

  const examPath = last.examType.replace('english_', 'english-')
  const examLabel = last.examType === 'english_1' ? '英语一' : '英语二'

  return (
    <Link
      href={`/reader/${last.year}/${examPath}/${last.section}`}
      className="double-shell group block transition duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1"
    >
      <div className="double-core flex h-full flex-col gap-6 p-6 md:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="eyebrow">Continue</div>
            <div className="mt-4 text-[2rem] leading-none font-semibold text-ink">
              {last.year} {examLabel}
            </div>
            <p className="mt-3 max-w-sm text-sm leading-6 text-ink-light">
              回到你上次停下来的位置，直接续做这一节，不重新找入口。
            </p>
          </div>
          <span className="rounded-full bg-white/70 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-ink-muted">
            Resume
          </span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div className="text-lg text-ink">{sectionLabel(last.section as Section)}</div>
          <span className="premium-button-secondary min-h-[46px] px-2 pl-4 text-xs">
            继续进入
            <span className="icon-island" aria-hidden="true">
              ↗
            </span>
          </span>
        </div>
      </div>
    </Link>
  )
}
