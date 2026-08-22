'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { Lock, Play } from 'lucide-react'
import { sectionLabel, type ExamType, type Section } from '@/lib/exam-set'
import { Card } from '@heroui/react'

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

const SECTION_ORDER = [
  'reading_text_1',
  'reading_text_2',
  'reading_text_3',
  'reading_text_4',
  'cloze',
  'new_question',
  'translation',
  'writing'
]

// Short codes for visual indicators
const SECTION_SHORT_CODES: Record<string, string> = {
  reading_text_1: 'T1',
  reading_text_2: 'T2',
  reading_text_3: 'T3',
  reading_text_4: 'T4',
  cloze: '完',
  new_question: '新',
  translation: '译',
  writing: '写'
}

export function YearCard({ year, examType, isNew, papers }: YearCardProps) {
  const examPath = examType.replace('english_', 'english-')
  
  const orderedPapers = [...papers].sort((a, b) => {
    return SECTION_ORDER.indexOf(a.section || '') - SECTION_ORDER.indexOf(b.section || '')
  })

  // Find the first interactive paper, or default to the first one in the list
  const targetPaper = orderedPapers.find(p => p.section && !['translation', 'writing'].includes(p.section)) || orderedPapers[0]
  const targetHref = targetPaper ? `/reader/${year}/${examPath}/${targetPaper.section}` : '#'

  // Calculate year-specific rich gradients to satisfy multi-color request
  const getGradient = (y: number) => {
    switch (y) {
      case 2026:
        return 'from-amber-500 via-orange-500 to-rose-600'
      case 2025:
        return 'from-violet-600 via-fuchsia-600 to-pink-600'
      case 2024:
        return 'from-rose-500 via-pink-600 to-violet-600'
      case 2023:
        return 'from-indigo-500 via-purple-600 to-indigo-800'
      case 2022:
        return 'from-emerald-500 via-teal-600 to-cyan-700'
      case 2021:
        return 'from-blue-600 via-sky-600 to-teal-500'
      case 2020:
        return 'from-red-500 via-rose-600 to-purple-800'
      default:
        return 'from-violet-600 via-indigo-600 to-purple-800'
    }
  }

  return (
    <Card 
      className="bg-paper border border-border rounded-container p-4 flex flex-col space-y-3.5 hover:border-accent/40 shadow-xs hover:shadow-md transition-all duration-300 select-none group relative"
    >
      {/* Clickable Area: Booklet Cover + Year Metadata */}
      <Link href={targetHref as Route} className="flex flex-col space-y-3.5 flex-1 cursor-pointer">
        {/* Test Paper Book Cover */}
        <div className="relative w-full aspect-[3/4.2] rounded-lg overflow-hidden shadow-sm group-hover:shadow-lg transition-all duration-300 transform group-hover:-translate-y-1 group-hover:rotate-0.5">
          {/* Cover Gradient Background */}
          <div className={`absolute inset-0 bg-gradient-to-br ${getGradient(year)} flex flex-col p-4 text-white justify-between`} />
          
          {/* Spine shadow simulation */}
          <div className="absolute left-0 top-0 bottom-0 w-2.5 bg-black/10 backdrop-blur-xs shadow-[inset_-1px_0_2px_rgba(0,0,0,0.15)]" />
          
          {/* Top Paper Header */}
          <div className="relative z-10 text-center border-b border-white/20 pb-2">
            <p className="text-[7.5px] font-sans tracking-[0.2em] font-semibold opacity-85 uppercase">
              National Entrance Examination
            </p>
            <p className="text-[9px] font-serif tracking-wider font-bold mt-0.5 text-white/95">
              全国硕士研究生统一招生考试
            </p>
          </div>

          {/* Center Paper Metadata */}
          <div className="relative z-10 flex flex-col items-center justify-center my-auto py-2">
            <span className="font-serif text-5xl font-extrabold tracking-wide drop-shadow-sm select-none">
              {year}
            </span>
            <span className="text-[10px] font-sans font-extrabold tracking-widest bg-white/25 px-2 py-0.5 rounded-full mt-2 select-none uppercase">
              {examType === 'english_1' ? '英语（一）' : '英语（二）'}
            </span>
          </div>

          {/* Bottom Paper Footer */}
          <div className="relative z-10 flex justify-between items-end border-t border-white/20 pt-2 text-white/90">
            <span className="text-[9px] font-serif font-semibold tracking-wider">真题试卷集</span>
            <span className="text-[8px] font-mono border border-dashed border-white/35 rounded-full px-1.5 py-0.2 select-none">
              OFFICIAL
            </span>
          </div>

          {/* Hover overlay with play button */}
          <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300 z-20">
            <div className="w-12 h-12 rounded-full bg-white/95 text-neutral-900 flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300">
              <Play className="w-5 h-5 fill-neutral-900 ml-0.5" />
            </div>
          </div>

          {/* New Badge */}
          {isNew && (
            <div className="absolute top-2 right-2 bg-rose-500 text-white font-mono text-[8px] font-extrabold px-1.5 py-0.5 rounded-md z-30 shadow-sm">
              NEW
            </div>
          )}
        </div>

        {/* Label and Info */}
        <div className="px-1 text-left">
          <h3 className="font-serif text-base font-bold text-ink leading-tight group-hover:text-accent transition-colors">
            {year} 年统一真题
          </h3>
          <p className="text-[10px] text-ink-muted mt-0.5">
            {papers.length} 个 Section
          </p>
        </div>
      </Link>

      {/* Progress Dots / Shortcodes Row (Non-clickable, Traffic Lights) */}
      <div className="px-1 pt-1.5 border-t border-border flex flex-wrap gap-1.5 justify-start items-center relative z-10">
        {orderedPapers.map((paper) => {
          if (!paper.section) return null
          const label = sectionLabel(paper.section as Section)
          const isLocked = paper.section === 'translation' || paper.section === 'writing'
          const shortCode = SECTION_SHORT_CODES[paper.section] || 'T'

          let statusClass = 'bg-neutral-100 dark:bg-neutral-900 text-neutral-400 dark:text-neutral-600 border-neutral-200 dark:border-neutral-800'
          if (isLocked) {
            statusClass = 'bg-neutral-50/50 dark:bg-neutral-950/20 text-neutral-300 dark:text-neutral-700 border-dashed border-neutral-200 dark:border-neutral-800 opacity-60'
          } else if (paper.status === 'completed') {
            statusClass = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-bold'
          } else if (paper.status === 'in_progress') {
            statusClass = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 font-bold'
          }

          const paperHref = `/reader/${year}/${examPath}/${paper.section}`

          return (
            <Link
              href={paperHref as Route}
              key={paper.id}
              title={`${label} (${paper.status === 'completed' ? '已完成' : paper.status === 'in_progress' ? '练习中' : '未开始'})`}
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-sans tracking-tighter select-none border transition-all duration-200 hover:scale-120 hover:border-accent hover:text-accent cursor-pointer ${statusClass}`}
            >
              {isLocked ? <Lock className="w-2.5 h-2.5 text-neutral-300 dark:text-neutral-700" /> : shortCode}
            </Link>
          )
        })}
      </div>
    </Card>
  )
}
