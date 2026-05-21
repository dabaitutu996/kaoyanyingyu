'use client'

import Link from 'next/link'

export function CheckinIcon() {
  return (
    <Link
      href="/checkin"
      className="premium-button-secondary group min-h-[52px] px-3 pl-5 text-sm text-ink"
    >
      <span className="text-left">
        <span className="block text-[0.65rem] uppercase tracking-[0.24em] text-ink-muted">Rhythm</span>
        <span className="block text-sm font-medium">打卡中心</span>
      </span>
      <span className="icon-island" aria-hidden="true">
        ↗
      </span>
    </Link>
  )
}
