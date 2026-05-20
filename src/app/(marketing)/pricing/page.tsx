'use client'

import { useState } from 'react'
import { PricingCard } from '@/components/membership/PricingCard'
import { UpgradePrompt } from '@/components/membership/UpgradePrompt'

export default function PricingPage() {
  const [open, setOpen] = useState(false)

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-6">
      <div className="mb-8 space-y-3">
        <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Pricing</p>
        <h1 className="text-4xl font-semibold text-ink">会员功能预览</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <PricingCard title="月卡" price="¥29" desc="AI 洗稿、深度词义、段落翻译等未来会员功能。" onBuy={() => setOpen(true)} />
        <PricingCard title="年卡" price="¥199" desc="适合长期备考用户，当前 V1 仅展示 UI 壳。" onBuy={() => setOpen(true)} />
      </div>

      <UpgradePrompt open={open} onClose={() => setOpen(false)} />
    </div>
  )
}
