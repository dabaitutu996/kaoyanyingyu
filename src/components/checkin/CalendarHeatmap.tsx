'use client'

interface CalendarHeatmapProps {
  history: Array<{ date: string; completedArticles: number; completedPapers: number }>
}

export function CalendarHeatmap({ history }: CalendarHeatmapProps) {
  return (
    <section className="rounded-[28px] border border-border bg-paper p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-ink">最近记录</h3>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {history.slice(0, 8).map((item) => (
          <div key={item.date} className="rounded-2xl border border-border bg-surface p-3 text-sm">
            <div className="font-medium text-ink">{item.date}</div>
            <div className="mt-1 text-ink-light">article {item.completedArticles} / paper {item.completedPapers}</div>
          </div>
        ))}
        {history.length === 0 ? <p className="text-sm text-ink-muted">还没有打卡历史。</p> : null}
      </div>
    </section>
  )
}
