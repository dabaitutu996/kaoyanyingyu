'use client'

import { Button } from '@/components/ui/button'

export function ExportDialog() {
  return (
    <div className="flex gap-2">
      <a href="/api/wordbook/export?format=txt">
        <Button variant="secondary">导出 TXT</Button>
      </a>
      <a href="/api/wordbook/export?format=csv">
        <Button variant="secondary">导出 CSV</Button>
      </a>
    </div>
  )
}
