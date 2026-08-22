'use client'

import { Button } from '@heroui/react'

interface ParseStatusCardProps {
  status: string
  onRetry: () => void
}

export function ParseStatusCard({ status, onRetry }: ParseStatusCardProps) {
  return (
    <section className="rounded-[28px] border border-border bg-paper p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Parse Status</p>
          <h3 className="mt-2 text-xl font-semibold text-ink">{status}</h3>
        </div>
        <Button variant="secondary" onPress={onRetry}>
          重新解析
        </Button>
      </div>
    </section>
  )
}
