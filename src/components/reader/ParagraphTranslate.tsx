'use client'

import { useState } from 'react'
import { Button } from '@heroui/react'
import { UpgradePrompt } from '@/components/membership/UpgradePrompt'

export function ParagraphTranslate() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        段落翻译
      </Button>
      <UpgradePrompt open={open} onClose={() => setOpen(false)} />
    </>
  )
}
