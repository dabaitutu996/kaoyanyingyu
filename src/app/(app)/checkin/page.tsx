'use client'

import { useEffect, useState } from 'react'
import { CalendarHeatmap } from '@/components/checkin/CalendarHeatmap'
import { ChallengeList } from '@/components/checkin/ChallengeList'
import { CheckinSettingsForm } from '@/components/checkin/CheckinSettingsForm'
import { ShareCard } from '@/components/checkin/ShareCard'
import { UnpaidPrompt } from '@/components/checkin/UnpaidPrompt'

export default function CheckinPage() {
  const [today, setToday] = useState<{ isDone: boolean } | null>(null)
  const [history, setHistory] = useState<Array<{ date: string; completedArticles: number; completedPapers: number }>>([])
  const [settings, setSettings] = useState<Array<{ id: string; challengeName: string | null; dailyTargetType: string; dailyTargetCount: number }>>([])

  async function load() {
    const [todayRes, historyRes, settingsRes] = await Promise.all([
      fetch('/api/checkin/today').then((res) => res.json()),
      fetch('/api/checkin/history').then((res) => res.json()),
      fetch('/api/checkin/settings').then((res) => res.json()),
    ])

    setToday(todayRes.today || null)
    setHistory(historyRes.history || [])
    setSettings(settingsRes.settings || [])
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      void load()
    }, 0)

    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
      <div className="space-y-3">
        <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Checkin</p>
        <h1 className="text-3xl font-semibold text-ink">打卡中心</h1>
      </div>

      <UnpaidPrompt />
      <CheckinSettingsForm onSaved={() => void load()} />
      <ChallengeList settings={settings} />
      <CalendarHeatmap history={history} />
      <ShareCard done={today?.isDone ?? false} />
    </div>
  )
}
