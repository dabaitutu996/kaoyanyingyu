'use client'

import { useEffect, useState } from 'react'
import { ContinueLastCard } from '@/components/home/ContinueLastCard'
import { ExamTabs } from '@/components/home/ExamTabs'
import { YearCard } from '@/components/home/YearCard'
import type { ExamType } from '@/lib/exam-set'
import { BookOpen } from 'lucide-react'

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

  const totalSections = years.reduce((count, group) => count + group.papers.length, 0)
  const completedSections = years.reduce(
    (count, group) => count + group.papers.filter((paper) => paper.status === 'completed').length,
    0
  )
  const activeSections = years.reduce(
    (count, group) => count + group.papers.filter((paper) => paper.status === 'in_progress').length,
    0
  )

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 space-y-8 relative">
      {/* Background ambient light blobs to enrich visual colors */}
      <div className="absolute top-[-100px] left-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-[200px] right-1/4 w-[400px] h-[400px] bg-rose-500/5 dark:bg-purple-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Premium Top Alert Countdown Banner */}
      <div className="rounded-[14px] border border-accent/25 bg-accent-bg px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs animate-in fade-in slide-in-from-top-3 duration-500">
        <div className="flex items-center gap-2.5 text-xs text-accent font-medium">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white font-bold text-xs animate-pulse">
            ⚡
          </span>
          <span>
            距离 <strong>2026 年考研</strong> 还有 <strong className="text-sm font-extrabold font-mono text-accent">{213}</strong> 天！保持专注，每日精读，一战成硕！
          </span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider bg-accent/10 text-accent px-2 py-0.5 rounded-full border border-accent/20">
          Target 2026
        </span>
      </div>

      {/* Greetings area with inline compact progress statistics */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-border pb-6 select-none">
        <div className="space-y-1.5">
          <span className="eyebrow">Workspace</span>
          <h1 className="text-2xl font-bold text-ink tracking-tight">早上好，离真题解构还有一步</h1>
          <p className="text-xs text-ink-muted font-medium">
            共 {totalSections} 个 Section • 已练习 {completedSections} 个 • 进行中 {activeSections} 个 • 覆盖率 {totalSections ? Math.round((completedSections / totalSections) * 100) : 0}%
          </p>
        </div>
      </section>

      {/* Full-width Category Tabs */}
      <div className="bg-paper border border-border rounded-container p-5 space-y-4 shadow-xs">
        <span className="text-[10px] font-mono font-bold tracking-widest text-ink-muted uppercase block">科目分类</span>
        <ExamTabs value={exam} onChange={(value) => setExam(value)} />
      </div>

      {/* Continue last progress (Full Width) */}
      {last && (
        <div className="space-y-2.5">
          <span className="text-[10px] font-mono font-bold tracking-widest text-ink-muted uppercase block pl-1">上次未完成</span>
          <ContinueLastCard last={last} />
        </div>
      )}

      {/* Grid of test booklets (Full Width, 5 columns responsive) */}
      <div className="space-y-4">
        <span className="text-[10px] font-mono font-bold tracking-widest text-ink-muted uppercase block pl-1">历年真题试卷集</span>
        
        {loading ? (
          <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="aspect-[3/4.2] border border-border bg-paper rounded-container animate-pulse p-4 flex flex-col justify-between">
                <div className="h-4 w-2/3 bg-border/60 rounded" />
                <div className="h-6 w-full bg-border/40 rounded" />
              </div>
            ))}
          </div>
        ) : years.length === 0 ? (
          <div className="border border-border bg-surface rounded-container p-8 text-center space-y-4 shadow-xs">
            <BookOpen className="w-12 h-12 text-ink-muted/30 mx-auto stroke-[1.5]" />
            <div className="space-y-1">
              <h3 className="font-sans text-lg font-bold text-ink">该科目没有题库内容</h3>
              <p className="text-xs text-ink-muted">目前暂未上线该分类的真题。请切换至另一科，或在右上角导入您的试卷。</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {years.map((group) => (
              <YearCard
                key={`${exam}-${group.year}`}
                year={group.year}
                examType={exam}
                isNew={group.isNew}
                papers={group.papers}
              />
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
