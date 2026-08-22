'use client'

import { useState } from 'react'
import { Target, PlusCircle } from 'lucide-react'

interface CheckinSettingsFormProps {
  onSaved: () => void
}

export function CheckinSettingsForm({ onSaved }: CheckinSettingsFormProps) {
  const [challengeName, setChallengeName] = useState('2026 考研精读百日突破')
  const [dailyTargetType, setDailyTargetType] = useState('article')
  const [dailyTargetCount, setDailyTargetCount] = useState(1)
  const [saving, setSaving] = useState(false)

  async function submit() {
    setSaving(true)
    try {
      await fetch('/api/checkin/settings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ challengeName, dailyTargetType, dailyTargetCount }),
      })
    } catch (e) {
      console.error(e)
    }
    
    // Simulate short save delay
    setTimeout(() => {
      setSaving(false)
      onSaved()
    }, 500)
  }

  return (
    <section className="rounded-container border border-border bg-paper p-6 shadow-xs space-y-4">
      <span className="text-[10px] font-mono font-bold tracking-widest text-accent uppercase block">Set Plan Target</span>
      <h3 className="font-sans text-sm font-bold text-ink flex items-center gap-2">
        <Target className="w-5 h-5 text-ink-muted stroke-[1.5]" />
        <span>设定新计划</span>
      </h3>

      <div className="grid gap-4">
        {/* Challenge Name input */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-ink-muted block tracking-wider uppercase pl-0.5">计划名称</label>
          <input
            value={challengeName}
            onChange={(event) => setChallengeName(event.target.value)}
            className="w-full h-10 px-3.5 rounded-btn border border-border text-xs font-medium focus:border-accent focus:outline-none bg-surface-hover/50 text-ink"
            placeholder="例如：每日精读百日突破"
          />
        </div>

        {/* Plan Settings split */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-ink-muted block tracking-wider uppercase pl-0.5">任务类型</label>
            <select
              value={dailyTargetType}
              onChange={(event) => setDailyTargetType(event.target.value)}
              className="w-full h-10 px-3 rounded-btn border border-border text-xs font-semibold focus:border-accent focus:outline-none bg-surface-hover/50 text-ink cursor-pointer"
            >
              <option value="article">按篇 (Articles)</option>
              <option value="paper">按套 (Papers)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-ink-muted block tracking-wider uppercase pl-0.5">目标数量</label>
            <input
              type="number"
              min={1}
              value={dailyTargetCount}
              onChange={(event) => setDailyTargetCount(Number(event.target.value))}
              className="w-full h-10 px-3.5 rounded-btn border border-border text-xs font-medium focus:border-accent focus:outline-none bg-surface-hover/50 text-ink font-mono"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            onClick={() => void submit()}
            disabled={saving}
            className="w-full h-10 bg-accent hover:bg-accent-hover disabled:bg-surface-hover disabled:text-ink-muted text-white text-xs font-semibold rounded-btn flex items-center justify-center gap-1.5 transition-colors shadow-3xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{saving ? '正在保存计划...' : '更新学习计划'}</span>
          </button>
        </div>
      </div>
    </section>
  )
}
