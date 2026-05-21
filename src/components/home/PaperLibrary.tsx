'use client'

import { useEffect, useState } from 'react'
import type { Route } from 'next'
import Link from 'next/link'
import { ContinueLastCard } from '@/components/home/ContinueLastCard'
import { ExamTabs } from '@/components/home/ExamTabs'
import { YearCard } from '@/components/home/YearCard'
import { CheckinIcon } from '@/components/checkin/CheckinIcon'
import { Reveal } from '@/components/shared/Reveal'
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

  const totalSections = years.reduce((count, group) => count + group.papers.length, 0)
  const completedSections = years.reduce(
    (count, group) => count + group.papers.filter((paper) => paper.status === 'completed').length,
    0
  )
  const activeSections = years.reduce(
    (count, group) => count + group.papers.filter((paper) => paper.status === 'in_progress').length,
    0
  )
  const quickHref =
    last?.year && last.examType && last.section
      ? (`/reader/${last.year}/${last.examType.replace('english_', 'english-')}/${last.section}` as Route)
      : null

  return (
    <div className="page-shell min-h-[100dvh]">
      <Reveal className="flex justify-center lg:justify-start">
        <div className="floating-pill w-full max-w-max flex-wrap justify-between gap-4 lg:flex-nowrap">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-[#fff8f1]">
              EN
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.24em] text-ink-muted">Graduate English</div>
              <div className="text-sm font-medium text-ink">真题阅读工作台</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-white/60 px-4 py-2 text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              V1 Library
            </span>
            <CheckinIcon />
          </div>
        </div>
      </Reveal>

      <section className="grid gap-6 py-10 md:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-8">
        <Reveal className="space-y-8">
          <div className="space-y-6">
            <span className="eyebrow">Curated Practice</span>
            <div className="space-y-5">
              <h1 className="headline-display text-ink">让卷子重新成为主角。</h1>
              <p className="max-w-2xl text-base leading-8 text-ink-light md:text-lg">
                这里不是那种堆满功能按钮的题库站。你先选年份，再选 section，查词、计时、答题和打卡自然接上，
                每一步都留白、克制、可持续。
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {quickHref ? (
              <Link href={quickHref} className="premium-button group w-full justify-between sm:w-auto">
                <span>回到上次进度</span>
                <span className="icon-island" aria-hidden="true">
                  ↗
                </span>
              </Link>
            ) : (
              <a href="#year-grid" className="premium-button group w-full justify-between sm:w-auto">
                <span>开始挑一套真题</span>
                <span className="icon-island" aria-hidden="true">
                  ↗
                </span>
              </a>
            )}
            <Link href="/upload" className="premium-button-secondary group w-full justify-between sm:w-auto">
              <span>上传自己的资料</span>
              <span className="icon-island" aria-hidden="true">
                ↗
              </span>
            </Link>
          </div>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-2">
          <Reveal className="double-shell md:col-span-2">
            <div className="double-core grid gap-4 p-6 md:grid-cols-[1.1fr_0.9fr] md:p-7">
              <div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Coverage</div>
                <div className="mt-4 text-[2.6rem] leading-none font-semibold text-ink">{totalSections || '—'}</div>
                <p className="mt-3 max-w-sm text-sm leading-6 text-ink-light">当前科目可直接进入的 section 总数。</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[1.5rem] bg-white/60 p-4">
                  <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Completed</div>
                  <div className="mt-3 text-3xl font-semibold text-ink">{completedSections}</div>
                </div>
                <div className="rounded-[1.5rem] bg-white/60 p-4">
                  <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">In Progress</div>
                  <div className="mt-3 text-3xl font-semibold text-ink">{activeSections}</div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal className="double-shell" delay={120}>
            <div className="double-core min-h-[208px] p-6">
              <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Reading Ritual</div>
              <div className="mt-4 text-2xl font-semibold text-ink">单栏阅读，注意力不被打碎。</div>
              <p className="mt-3 text-sm leading-6 text-ink-light">从题库入口到答题工作台，始终维持一个清楚、安静的主视线。</p>
            </div>
          </Reveal>

          <Reveal className="double-shell" delay={220}>
            <div className="double-core min-h-[208px] p-6">
              <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Progress Memory</div>
              <div className="mt-4 text-2xl font-semibold text-ink">恢复上次进度，不重新找入口。</div>
              <p className="mt-3 text-sm leading-6 text-ink-light">未完成 section 的节奏会被记住，你回来就能续上。</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.42fr_0.58fr] lg:gap-8">
        <div className="space-y-6">
          <Reveal>
            <ExamTabs
              value={exam}
              onChange={(value) => {
                setExam(value)
              }}
            />
          </Reveal>

          {last ? (
            <Reveal delay={120}>
              <ContinueLastCard last={last} />
            </Reveal>
          ) : null}

          <Reveal className="double-shell" delay={180}>
            <div className="double-core space-y-4 p-6 md:p-7">
              <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Study Protocol</div>
              <div className="text-2xl font-semibold text-ink">先选卷，再进 section。</div>
              <p className="text-sm leading-6 text-ink-light">
                题库页不替你做太多决定，只把有效入口铺开。你决定今天刷哪一年、哪一节，工具在进入后再出现。
              </p>
            </div>
          </Reveal>
        </div>

        <div id="year-grid" className="space-y-5">
          {loading ? (
            <Reveal className="double-shell">
              <div className="double-core space-y-4 p-6 md:p-8">
                <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Loading Library</div>
                <div className="h-16 rounded-[1.5rem] bg-white/60" />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="h-28 rounded-[1.5rem] bg-white/60" />
                  <div className="h-28 rounded-[1.5rem] bg-white/60" />
                </div>
              </div>
            </Reveal>
          ) : years.length === 0 ? (
            <Reveal className="double-shell">
              <div className="double-core p-8">
                <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Empty State</div>
                <div className="mt-4 text-3xl font-semibold text-ink">这一科还没有题库内容。</div>
                <p className="mt-3 max-w-xl text-sm leading-6 text-ink-light">先切到另一科，或者去上传你自己的资料。</p>
              </div>
            </Reveal>
          ) : (
            years.map((group, index) => (
              <Reveal key={`${exam}-${group.year}`} delay={index * 80}>
                <YearCard year={group.year} examType={exam} isNew={group.isNew} papers={group.papers} />
              </Reveal>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
