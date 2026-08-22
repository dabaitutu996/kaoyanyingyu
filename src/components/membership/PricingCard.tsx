'use client'

import { Button } from '@heroui/react'

interface PricingCardProps {
  title: string
  price: string
  desc: string
  onBuy: () => void
}

export function PricingCard({ title, price, desc, onBuy }: PricingCardProps) {
  return (
    <section className="rounded-[28px] border border-border bg-paper p-6 shadow-sm">
      <h2 className="text-2xl font-semibold text-ink">{title}</h2>
      <p className="mt-3 text-4xl font-semibold text-ink">{price}</p>
      <p className="mt-3 text-sm leading-7 text-ink-light">{desc}</p>
      <div className="mt-6">
        <Button onPress={onBuy} variant="primary">立即开通</Button>
      </div>
    </section>
  )
}
