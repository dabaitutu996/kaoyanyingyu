'use client'

import Link from 'next/link'

export function HistoryDrawer() {
  return (
    <aside className="rounded-[28px] border border-border bg-paper p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-ink">历史记录</h3>
      <p className="mt-2 text-sm text-ink-light">V1 先提供入口，详细历史在独立页面查看。</p>
      <div className="mt-4">
        <Link href="/history" className="text-sm text-accent">
          打开历史页
        </Link>
      </div>
    </aside>
  )
}
