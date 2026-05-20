'use client'

interface ChallengeListProps {
  settings: Array<{ id: string; challengeName: string | null; dailyTargetType: string; dailyTargetCount: number }>
}

export function ChallengeList({ settings }: ChallengeListProps) {
  return (
    <section className="rounded-[28px] border border-border bg-paper p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-ink">挑战列表</h3>
      <div className="mt-4 grid gap-3">
        {settings.map((item) => (
          <div key={item.id} className="rounded-2xl border border-border bg-surface p-4 text-sm">
            <div className="font-medium text-ink">{item.challengeName || '未命名挑战'}</div>
            <div className="mt-1 text-ink-light">
              {item.dailyTargetType} · {item.dailyTargetCount}
            </div>
          </div>
        ))}
        {settings.length === 0 ? <p className="text-sm text-ink-muted">暂无挑战设置。</p> : null}
      </div>
    </section>
  )
}
