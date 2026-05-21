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
    <div className="double-shell">
      <div className="double-core grid gap-3 p-3 md:grid-cols-2">
        {ITEMS.map((item) => {
          const active = item.value === value
          return (
            <button
              key={item.value}
              onClick={() => onChange(item.value)}
              className={`rounded-[1.5rem] px-5 py-5 text-left transition duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                active
                  ? 'bg-[linear-gradient(135deg,rgba(163,83,52,0.16)_0%,rgba(255,248,241,0.9)_100%)] text-ink shadow-[0_18px_40px_rgba(163,83,52,0.12)]'
                  : 'bg-transparent text-ink hover:-translate-y-0.5 hover:bg-white/60'
              }`}
            >
              <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Exam Track</div>
              <div className="mt-3 text-2xl font-semibold">{item.label}</div>
              <div className={`mt-2 text-sm ${active ? 'text-ink-light' : 'text-ink-muted'}`}>{item.note}</div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
