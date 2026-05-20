'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface CheckinSettingsFormProps {
  onSaved: () => void
}

export function CheckinSettingsForm({ onSaved }: CheckinSettingsFormProps) {
  const [challengeName, setChallengeName] = useState('每日阅读')
  const [dailyTargetType, setDailyTargetType] = useState('article')
  const [dailyTargetCount, setDailyTargetCount] = useState(1)

  async function submit() {
    await fetch('/api/checkin/settings', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ challengeName, dailyTargetType, dailyTargetCount }),
    })
    onSaved()
  }

  return (
    <section className="rounded-[28px] border border-border bg-paper p-6 shadow-sm">
      <h3 className="text-xl font-semibold text-ink">打卡目标</h3>
      <div className="mt-4 grid gap-4">
        <input
          value={challengeName}
          onChange={(event) => setChallengeName(event.target.value)}
          className="rounded-xl border border-border px-3 py-2 text-sm"
          placeholder="挑战名称"
        />
        <select
          value={dailyTargetType}
          onChange={(event) => setDailyTargetType(event.target.value)}
          className="rounded-xl border border-border px-3 py-2 text-sm"
        >
          <option value="article">按篇</option>
          <option value="paper">按套</option>
        </select>
        <input
          type="number"
          min={1}
          value={dailyTargetCount}
          onChange={(event) => setDailyTargetCount(Number(event.target.value))}
          className="rounded-xl border border-border px-3 py-2 text-sm"
        />
        <Button onClick={() => void submit()}>保存设置</Button>
      </div>
    </section>
  )
}
