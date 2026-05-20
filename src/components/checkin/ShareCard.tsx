'use client'

interface ShareCardProps {
  done: boolean
}

export function ShareCard({ done }: ShareCardProps) {
  return (
    <section className="rounded-[28px] border border-border bg-[linear-gradient(135deg,#fff7f0_0%,#fff 100%)] p-6 shadow-sm">
      <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Share</p>
      <h3 className="mt-3 text-2xl font-semibold text-ink">{done ? '今日已打卡' : '继续完成今日打卡'}</h3>
      <p className="mt-3 text-sm leading-7 text-ink-light">V1 先提供分享卡片视觉壳，后续可接 html-to-image 导出图片。</p>
    </section>
  )
}
