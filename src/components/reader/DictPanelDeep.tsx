'use client'

import { useState } from 'react'
import { Button } from '@heroui/react'
import { UpgradePrompt } from '@/components/membership/UpgradePrompt'

export function DictPanelDeep() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        深度词义
      </Button>
      <UpgradePrompt open={open} onClose={() => setOpen(false)} />
    </>
  )
}
