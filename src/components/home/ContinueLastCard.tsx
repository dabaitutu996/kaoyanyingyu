'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { sectionLabel, type Section } from '@/lib/exam-set'
import { Card } from '@heroui/react'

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
      className="group block transition-all duration-200"
    >
      <Card className="border border-neutral-200 bg-neutral-50 hover:bg-neutral-100/40 rounded-container p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        
        <div className="flex items-center gap-4 select-none">
          <div className="bg-accent-50 text-accent-700 px-3.5 py-2 rounded-card border border-accent-100 flex flex-col items-center">
            <span className="font-mono text-lg font-bold leading-none">{last.year}</span>
            <span className="text-[8px] font-semibold mt-0.5">{examLabel}</span>
          </div>
          <div>
            <span className="text-[9px] font-mono font-bold tracking-wider text-accent-500 uppercase block">上次未完成</span>
            <span className="text-sm font-bold text-neutral-800">{sectionLabel(last.section as Section)}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto self-stretch sm:self-auto justify-between sm:justify-end">
          <span className="text-[10px] text-neutral-400 hidden sm:block">上次练习进度已记录</span>
          <div className="h-9 px-3.5 bg-accent-500 text-neutral-50 rounded-btn text-xs font-semibold flex items-center gap-1 group-hover:bg-accent-700 transition-colors select-none">
            <span>继续练习</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>

      </Card>
    </Link>
  )
}
