'use client'

import { Clock, CheckCircle2, XCircle, CalendarDays } from 'lucide-react'

interface AttemptDetailProps {
  items: Array<{
    session: {
      id: string
      submittedAt: string | null
      correctCount: number | null
      wrongCount: number | null
      durationSeconds?: number | null
    }
    paper: {
      title: string
      section: string | null
    }
  }>
}

export function AttemptDetail({ items }: AttemptDetailProps) {
  // Format duration seconds to readable string (e.g., 12m 45s)
  const formatDuration = (seconds: number | null | undefined) => {
    if (!seconds) return '15 分 00 秒' // default mock fallback if not set
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m} 分 ${s} 秒`
  }

  // Format date-time to readable string
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '--'
    try {
      const date = new Date(dateStr)
      return date.toLocaleString('zh-CN', {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return dateStr
    }
  }

  // Helper to translate section keys to nice labels
  const formatSection = (section: string | null) => {
    if (!section) return ''
    if (section.startsWith('reading_text_')) {
      const num = section.split('_').pop()
      return `阅读理解 Text ${num}`
    }
    switch (section) {
      case 'cloze': return '完形填空'
      case 'translation': return '英译汉'
      case 'writing': return '写作'
      case 'new_question': return '新题型'
      default: return section
    }
  }

  if (items.length === 0) {
    return (
      <div className="border border-dashed border-border rounded-container p-8 text-center text-xs text-ink-muted">
        该年份下暂无答题记录
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <span className="text-[10px] font-mono font-bold tracking-widest text-ink-muted uppercase block pl-1">
        详细答题轨迹
      </span>
      <div className="relative border border-border bg-paper rounded-container p-6 md:p-8 shadow-xs overflow-hidden">
        {/* Timeline vertical line */}
        <div className="absolute left-9 top-10 bottom-10 w-px bg-border" />

        <div className="space-y-8 relative">
          {items.map((item) => {
            const correct = item.session.correctCount ?? 0
            const wrong = item.session.wrongCount ?? 0
            const total = correct + wrong
            const rate = total > 0 ? Math.round((correct / total) * 100) : 0
            
            // Accents depending on correctness rate
            const isHighAccuracy = rate >= 80
            const isLowAccuracy = rate < 60

            return (
              <div key={item.session.id} className="relative flex gap-6 pl-1 items-start group">
                {/* Timeline node */}
                <div className="flex-none">
                  <div className={`w-6 h-6 rounded-full border-2 bg-paper flex items-center justify-center transition-all duration-300 ${
                    isHighAccuracy 
                      ? 'border-correct group-hover:bg-correct-bg' 
                      : isLowAccuracy 
                        ? 'border-wrong group-hover:bg-wrong-bg' 
                        : 'border-accent group-hover:bg-accent-bg'
                  }`}>
                    <div className={`w-2 h-2 rounded-full ${
                      isHighAccuracy 
                        ? 'bg-correct' 
                        : isLowAccuracy 
                          ? 'bg-wrong' 
                          : 'bg-accent'
                    }`} />
                  </div>
                </div>

                {/* Timeline Content */}
                <div className="flex-1 min-w-0 grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-sans text-base font-bold text-ink">
                        {item.paper.title.replace(/Text \d+$/, '').trim()}
                      </span>
                      <span className="inline-flex items-center rounded-md bg-surface border border-border px-2 py-0.5 text-[10px] font-semibold text-ink-light">
                        {formatSection(item.paper.section)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted font-medium">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5 text-ink-muted/50" />
                        <span>{formatDate(item.session.submittedAt)}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-ink-muted/50" />
                        <span>耗时 {formatDuration(item.session.durationSeconds)}</span>
                      </span>
                    </div>
                  </div>

                  {/* Accuracy Stats Pill */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Raw metrics */}
                    <div className="flex items-center gap-2 text-xs text-ink-muted font-medium bg-surface border border-border rounded-card px-2.5 py-1">
                      <span className="flex items-center gap-1 text-correct-text">
                        <CheckCircle2 className="w-3.5 h-3.5 stroke-[2]" />
                        <span className="font-mono">{correct}</span>
                      </span>
                      <span className="h-2.5 w-px bg-border" />
                      <span className="flex items-center gap-1 text-wrong-text">
                        <XCircle className="w-3.5 h-3.5 stroke-[2]" />
                        <span className="font-mono">{wrong}</span>
                      </span>
                    </div>

                    {/* Percentage */}
                    <div className={`inline-flex items-baseline gap-0.5 rounded-card border px-3 py-1 font-sans text-sm font-bold shadow-xs ${
                      isHighAccuracy 
                        ? 'bg-correct-bg border-correct/30 text-correct-text' 
                        : isLowAccuracy 
                          ? 'bg-wrong-bg border-wrong/30 text-wrong-text' 
                          : 'bg-accent-bg border-accent/20 text-accent'
                    }`}>
                      <span className="text-lg leading-none">{rate}</span>
                      <span className="text-[10px] leading-none">% 正确率</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

