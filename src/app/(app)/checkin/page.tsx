'use client'

import { useEffect, useState } from 'react'
import { CalendarHeatmap } from '@/components/checkin/CalendarHeatmap'
import { ChallengeList } from '@/components/checkin/ChallengeList'
import { CheckinSettingsForm } from '@/components/checkin/CheckinSettingsForm'
import { ShareCard } from '@/components/checkin/ShareCard'
import { UnpaidPrompt } from '@/components/checkin/UnpaidPrompt'
import { Flame, CheckCircle2, Trophy } from 'lucide-react'

export default function CheckinPage() {
  const [today, setToday] = useState<{ isDone: boolean; completedArticles: number } | null>(null)
  const [history, setHistory] = useState<Array<{ date: string; completedArticles: number; completedPapers: number }>>([])
  const [settings, setSettings] = useState<Array<{ id: string; challengeName: string | null; dailyTargetType: string; dailyTargetCount: number }>>([])
  const [streakDays, setStreakDays] = useState(86) // mock streak starting count
  const [loading, setLoading] = useState(true)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Seed default mock history dates for the heatmap
  const getMockHistory = () => {
    const list = []
    const todayDate = new Date()
    // Populate past 60 days with random mock study activities
    for (let i = 1; i <= 60; i++) {
      const pastDate = new Date(todayDate)
      pastDate.setDate(todayDate.getDate() - i)
      
      // Randomly populate some days to make heatmap beautiful
      const rand = Math.random()
      if (rand > 0.4) {
        list.push({
          date: pastDate.toISOString().slice(0, 10),
          completedArticles: Math.floor(Math.random() * 3) + 1,
          completedPapers: 0
        })
      }
    }
    return list
  }

  useEffect(() => {
    let isMounted = true
    async function load() {
      try {
        const [todayRes, historyRes, settingsRes] = await Promise.all([
          fetch('/api/checkin/today').then((res) => res.json()).catch(() => ({})),
          fetch('/api/checkin/history').then((res) => res.json()).catch(() => ({})),
          fetch('/api/checkin/settings').then((res) => res.json()).catch(() => ({})),
        ])

        if (!isMounted) return

        const hasHistory = historyRes.history && historyRes.history.length > 0
        const finalHistory = hasHistory ? historyRes.history : getMockHistory()
        setHistory(finalHistory)

        const localTodayDone = window.localStorage.getItem('mock_today_done') === 'true'
        if (localTodayDone) {
          setToday({ isDone: true, completedArticles: 1 })
          setStreakDays(87)
          const todayStr = new Date().toISOString().slice(0, 10)
          if (!finalHistory.some((h: { date: string }) => h.date === todayStr)) {
            setHistory([{ date: todayStr, completedArticles: 1, completedPapers: 0 }, ...finalHistory])
          }
        } else {
          setToday(todayRes.today || { isDone: false, completedArticles: 0 })
        }

        if (settingsRes.settings && settingsRes.settings.length > 0) {
          setSettings(settingsRes.settings)
        } else {
          setSettings([
            { id: 'mock-setting', challengeName: '2026 考研精读百日突破', dailyTargetType: 'article', dailyTargetCount: 1 }
          ])
        }
      } catch {
        if (!isMounted) return
        setHistory(getMockHistory())
        setToday({ isDone: false, completedArticles: 0 })
        setSettings([
          { id: 'mock-setting', challengeName: '2026 考研精读百日突破', dailyTargetType: 'article', dailyTargetCount: 1 }
        ])
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    const timer = setTimeout(() => {
      void load()
    }, 0)

    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [refreshTrigger])

  const handleMockCheckin = () => {
    window.localStorage.setItem('mock_today_done', 'true')
    setToday({ isDone: true, completedArticles: 1 })
    setStreakDays(87)
    
    // Add today to heatmap
    const todayStr = new Date().toISOString().slice(0, 10)
    setHistory((prev) => {
      if (prev.some((h) => h.date === todayStr)) return prev
      return [{ date: todayStr, completedArticles: 1, completedPapers: 0 }, ...prev]
    })
  }

  const handleResetCheckin = () => {
    window.localStorage.removeItem('mock_today_done')
    setToday({ isDone: false, completedArticles: 0 })
    setStreakDays(86)
    
    // Remove today from heatmap
    const todayStr = new Date().toISOString().slice(0, 10)
    setHistory((prev) => prev.filter((h) => h.date !== todayStr))
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 text-center text-xs text-ink-muted">
        正在载入打卡习惯看板...
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 md:px-6">
      
      {/* Title & Info */}
      <section className="flex flex-col gap-1.5 border-b border-border pb-6">
        <span className="text-[10px] font-mono font-bold tracking-widest text-accent uppercase block">Checkin & Habit</span>
        <h1 className="font-sans text-2xl font-bold text-ink tracking-tight flex items-center gap-2.5">
          <Trophy className="w-8 h-8 text-accent stroke-[1.5]" />
          <span>打卡中心</span>
        </h1>
        <p className="text-xs text-ink-muted font-medium">规划每日学习计划，生成精读打卡海报，记录上岸路上的每一步坚持。</p>
      </section>

      <UnpaidPrompt />

      {/* Top dashboard summary cards */}
      <div className="grid gap-6 md:grid-cols-[0.4fr_0.6fr]">
        {/* Left column: Today status widget */}
        <div className="border border-border bg-paper rounded-container p-6 flex flex-col justify-between relative overflow-hidden shadow-xs">
          <div className="absolute right-0 top-0 -mt-8 -mr-8 w-24 h-24 rounded-full bg-accent-bg blur-2xl" />
          
          <div className="space-y-4 relative">
            <span className="text-[10px] font-mono font-bold tracking-widest text-ink-muted uppercase block">Today Progress</span>
            <h3 className="font-sans text-base font-bold text-ink">
              {today?.isDone ? '今天任务已圆满达成' : '今日真题分析尚未完成'}
            </h3>
            
            {/* Streak display */}
            <div className="flex items-center gap-3 bg-accent-bg border border-accent/20 rounded-card p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-white">
                <Flame className="h-6 w-6 fill-white" />
              </div>
              <div>
                <span className="text-[9px] font-bold text-ink-muted block tracking-wider uppercase">已连续分析打卡</span>
                <div className="flex items-baseline gap-1">
                  <span className="font-sans text-xl font-extrabold text-ink leading-none">{streakDays}</span>
                  <span className="text-xs font-semibold text-ink-light">天</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-ink-muted leading-relaxed">
              {today?.isDone 
                ? '您已达成今日的真题精读目标！可以点击下方生成精美的打卡专属纪念卡片分享成果。' 
                : '系统检测到您今天尚未提交任何阅读答题。完成任意一章真题精读或点击右侧一键模拟，即可激活今日打卡。'}
            </p>
          </div>

          <div className="pt-6 border-t border-border mt-6 flex gap-2">
            {!today?.isDone ? (
              <button
                onClick={handleMockCheckin}
                className="flex-1 h-11 bg-accent hover:bg-accent-hover text-white text-xs font-semibold rounded-btn flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>一键模拟今日打卡</span>
              </button>
            ) : (
              <button
                onClick={handleResetCheckin}
                className="flex-1 h-10 border border-border text-ink-muted hover:text-danger hover:bg-danger/5 text-xs font-semibold rounded-btn flex items-center justify-center transition-colors"
              >
                <span>撤销今日打卡 (重置)</span>
              </button>
            )}
          </div>
        </div>

        {/* Right column: Target settings & active Challenge */}
        <div className="flex flex-col gap-6">
          <ChallengeList settings={settings} />
          <CheckinSettingsForm onSaved={() => setRefreshTrigger((prev) => prev + 1)} />
        </div>
      </div>

      {/* Heatmap Grid */}
      <CalendarHeatmap history={history} />

      {/* Share Poster Card */}
      <ShareCard done={today?.isDone ?? false} />
    </div>
  )
}
