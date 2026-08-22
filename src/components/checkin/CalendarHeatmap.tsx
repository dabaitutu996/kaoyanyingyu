'use client'

import { useState, useMemo } from 'react'
import { Calendar, HelpCircle } from 'lucide-react'

interface CalendarHeatmapProps {
  history: Array<{ date: string; completedArticles: number; completedPapers: number }>
}

export function CalendarHeatmap({ history }: CalendarHeatmapProps) {
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null)

  // Build map of date -> completed count for fast lookup
  const historyMap = useMemo(() => {
    const map = new Map<string, number>()
    history.forEach((h) => {
      // Handle date format differences (e.g. YYYY-MM-DD)
      const dateKey = h.date.slice(0, 10)
      map.set(dateKey, (map.get(dateKey) ?? 0) + h.completedArticles)
    })
    return map
  }, [history])

  // Generate 53 weeks (371 days) leading up to today (aligned to week start)
  const heatmapDays = useMemo(() => {
    const days = []
    const today = new Date()
    
    // Find the day of week for today: 0 is Sunday, 6 is Saturday
    // We want the grid to end on today, but to fit perfectly, let's go back 364 days + whatever is needed to make the first column start on Sunday
    
    const totalDaysNeeded = 371 // 53 weeks * 7 days
    const startDate = new Date(today)
    startDate.setDate(today.getDate() - totalDaysNeeded + 1)
    
    // Align start date to the nearest preceding Sunday
    const startDayOffset = startDate.getDay() // 0 = Sun, 1 = Mon, etc.
    startDate.setDate(startDate.getDate() - startDayOffset)

    for (let i = 0; i < totalDaysNeeded; i++) {
      const currentDate = new Date(startDate)
      currentDate.setDate(startDate.getDate() + i)
      
      const dateStr = currentDate.toISOString().slice(0, 10)
      const count = historyMap.get(dateStr) ?? 0
      
      days.push({
        date: dateStr,
        dayOfWeek: currentDate.getDay(),
        month: currentDate.getMonth(),
        dayOfMonth: currentDate.getDate(),
        year: currentDate.getFullYear(),
        count,
      })
    }
    return days
  }, [historyMap])

  // Group months to draw labels above the columns
  const monthLabels = useMemo(() => {
    const labels: Array<{ text: string; colIndex: number }> = []
    let lastMonth = -1
    
    // Every 7 days is 1 column
    for (let col = 0; col < 53; col++) {
      const dayIndex = col * 7
      if (dayIndex < heatmapDays.length) {
        const day = heatmapDays[dayIndex]
        if (day.month !== lastMonth) {
          const monthText = new Date(day.year, day.month, 1).toLocaleString('zh-CN', { month: 'short' })
          labels.push({ text: monthText, colIndex: col })
          lastMonth = day.month
        }
      }
    }
    // Filter labels that are too close to each other
    return labels.filter((lbl, i, arr) => {
      if (i === 0) return true
      return lbl.colIndex - arr[i - 1].colIndex >= 3
    })
  }, [heatmapDays])

  // Get opacity class or color based on count
  const getColorClass = (count: number) => {
    if (count === 0) return 'bg-neutral-100/80 hover:bg-neutral-200/50'
    if (count === 1) return 'bg-accent-500/20 border border-accent-500/10'
    if (count === 2) return 'bg-accent-500/45 border border-accent-500/20'
    if (count === 3) return 'bg-accent-500/75 border border-accent-500/30'
    return 'bg-accent-500 border border-accent-500/40 text-neutral-50'
  }

  return (
    <section className="rounded-container border border-neutral-200/80 bg-paper p-6 md:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-100 pb-4">
        <div className="space-y-1">
          <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Activity Heatmap</span>
          <h3 className="font-serif text-lg font-bold text-neutral-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-neutral-600 stroke-[1.5]" />
            <span>备考精读热力图</span>
          </h3>
          <p className="text-[10px] text-neutral-400 font-medium">记录您过去一年的备考习惯。紫色越深代表当天分析的真题篇数越多。</p>
        </div>

        {/* Heatmap legends */}
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-neutral-400">
          <span>少</span>
          <div className="w-2.5 h-2.5 rounded bg-neutral-100/80" />
          <div className="w-2.5 h-2.5 rounded bg-accent-500/20" />
          <div className="w-2.5 h-2.5 rounded bg-accent-500/45" />
          <div className="w-2.5 h-2.5 rounded bg-accent-500/75" />
          <div className="w-2.5 h-2.5 rounded bg-accent-500" />
          <span>多</span>
        </div>
      </div>

      <div className="relative">
        {/* Responsive Scrolling Heatmap Container */}
        <div className="overflow-x-auto pb-4 scrollbar-thin select-none">
          <div className="min-w-[650px] relative pr-2">
            {/* Month labels row */}
            <div className="h-5 relative pl-7 mb-1 text-[9px] font-bold text-neutral-400">
              {monthLabels.map((lbl, idx) => (
                <span 
                  key={idx} 
                  className="absolute"
                  style={{ left: `${28 + lbl.colIndex * 11.5}px` }}
                >
                  {lbl.text}
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              {/* Weekday indicators column */}
              <div className="flex flex-col justify-between text-[9px] font-bold text-neutral-400 w-5 py-1 text-right pr-1">
                <span>周日</span>
                <span>周二</span>
                <span>周四</span>
                <span>周六</span>
              </div>

              {/* Day cells grid */}
              <div className="grid grid-flow-col grid-rows-7 gap-[1.5px] flex-1">
                {heatmapDays.map((day, idx) => (
                  <div
                    key={idx}
                    className={`w-2.5 h-2.5 rounded-[2px] transition-all duration-150 cursor-pointer ${getColorClass(day.count)}`}
                    onMouseEnter={() => setHoveredDay({ date: day.date, count: day.count })}
                    onMouseLeave={() => setHoveredDay(null)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Hover Tooltip Overlay */}
        <div className="absolute right-0 bottom-0 text-[10px] font-mono font-bold text-neutral-400 bg-neutral-100/60 border border-neutral-200/50 rounded-card px-2.5 py-1 h-6 flex items-center shadow-3xs pointer-events-none transition-all">
          {hoveredDay ? (
            <span>
              {hoveredDay.date} : 已精读 <strong className="text-accent-600">{hoveredDay.count}</strong> 篇
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <HelpCircle className="w-3 h-3 text-neutral-400" />
              <span>悬停方块查看详情</span>
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
