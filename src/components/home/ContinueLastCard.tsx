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
      className="block rounded-[24px] border border-accent/10 bg-[linear-gradient(135deg,#fff5ee_0%,#fdf7f3_100%)] p-5 transition hover:border-accent/20 hover:shadow-sm"
    >
      <div className="font-sans text-xs uppercase tracking-[0.12em] text-accent">Continue</div>
      <div className="mt-2 text-2xl font-semibold text-ink">
        {last.year} {examLabel}
      </div>
      <p className="mt-1 text-sm text-ink-light">{sectionLabel(last.section as Section)}</p>
    </Link>
  )
}
