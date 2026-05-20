'use client'

import type { ExamType } from '@/lib/exam-set'

interface ExamTabsProps {
  value: ExamType
  onChange: (value: ExamType) => void
}

const ITEMS: Array<{ value: ExamType; label: string; note: string }> = [
  { value: 'english_1', label: '英语一', note: '学硕 / 更偏阅读' },
  { value: 'english_2', label: '英语二', note: '专硕 / 更偏应用' },
]

export function ExamTabs({ value, onChange }: ExamTabsProps) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {ITEMS.map((item) => {
        const active = item.value === value
        return (
          <button
            key={item.value}
            onClick={() => onChange(item.value)}
            className={`rounded-2xl border px-5 py-4 text-left transition ${
              active
                ? 'border-accent/20 bg-accent-bg text-accent shadow-sm'
                : 'border-border bg-paper text-ink hover:border-accent/15 hover:bg-surface'
            }`}
          >
            <div className="font-sans text-sm font-medium">{item.label}</div>
            <div className={`mt-1 text-sm ${active ? 'text-accent/80' : 'text-ink-muted'}`}>{item.note}</div>
          </button>
        )
      })}
    </div>
  )
}
