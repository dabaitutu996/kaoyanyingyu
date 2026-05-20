'use client'

import Link from 'next/link'

export function CheckinIcon() {
  return (
    <Link
      href="/checkin"
      className="inline-flex h-10 items-center rounded-full border border-border bg-paper px-4 text-sm text-ink-light shadow-sm"
    >
      打卡中心
    </Link>
  )
}
