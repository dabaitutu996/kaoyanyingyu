'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { UpgradePrompt } from '@/components/membership/UpgradePrompt'

export function PolishButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        AI 洗稿
      </Button>
      <UpgradePrompt open={open} onClose={() => setOpen(false)} />
    </>
  )
}
