'use client'

import type { ExamType } from '@/lib/exam-set'
import { Tabs } from '@heroui/react'

interface ExamTabsProps {
  value: ExamType
  onChange: (value: ExamType) => void
}

const ITEMS: Array<{ value: ExamType; label: string }> = [
  { value: 'english_1', label: '英语一' },
  { value: 'english_2', label: '英语二' },
]

export function ExamTabs({ value, onChange }: ExamTabsProps) {
  return (
    <Tabs
      selectedKey={value}
      onSelectionChange={(key) => onChange(key as ExamType)}
      variant="secondary"
      className="w-full select-none"
    >
      <Tabs.ListContainer className="border-b border-neutral-200/50 pb-px">
        <Tabs.List aria-label="Exam Types" className="flex gap-8">
          {ITEMS.map((item) => (
            <Tabs.Tab
              key={item.value}
              id={item.value}
              className="relative pb-3 text-left transition-all duration-200 focus:outline-none data-[selected=true]:text-neutral-900 group cursor-pointer"
            >
              <div className="flex flex-col">
                <span className="text-base font-semibold text-neutral-400 group-data-[selected=true]:text-neutral-900 group-data-[selected=true]:font-bold group-hover:text-neutral-600 group-data-[selected=true]:group-hover:text-neutral-900 transition-colors duration-200">
                  {item.label}
                </span>
              </div>
              <Tabs.Indicator className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  )
}

