'use client'

import { Trophy, ShieldCheck } from 'lucide-react'

interface ChallengeListProps {
  settings: Array<{ id: string; challengeName: string | null; dailyTargetType: string; dailyTargetCount: number }>
}

export function ChallengeList({ settings }: ChallengeListProps) {
  return (
    <section className="rounded-container border border-border bg-paper p-6 shadow-xs space-y-4">
      <span className="text-[10px] font-mono font-bold tracking-widest text-accent uppercase block">Active Challenges</span>
      <h3 className="font-sans text-sm font-bold text-ink flex items-center gap-2">
        <Trophy className="w-5 h-5 text-ink-muted stroke-[1.5]" />
        <span>我的备考挑战</span>
      </h3>

      <div className="grid gap-3.5">
        {settings.map((item) => (
          <div key={item.id} className="relative rounded-card border border-border bg-surface-hover/50 p-4 flex justify-between items-start group hover:border-accent/40 transition-colors">
            <div className="space-y-1">
              <h4 className="font-sans text-xs font-bold text-ink">
                {item.challengeName || '未命名备考计划'}
              </h4>
              <p className="text-xs text-ink-muted font-medium">
                目标任务：每日精读分析 <strong className="text-ink-light font-mono">{item.dailyTargetCount}</strong> {item.dailyTargetType === 'article' ? '篇真题阅读' : '套完整卷'}
              </p>
            </div>
            
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-bg text-accent">
              <ShieldCheck className="h-4 w-4 stroke-[2]" />
            </div>
          </div>
        ))}

        {settings.length === 0 ? (
          <div className="border border-dashed border-border rounded-card p-6 text-center text-xs text-ink-muted">
            暂无挑战目标，请在下方设定您的备考计划
          </div>
        ) : null}
      </div>
    </section>
  )
}
