import { Button } from '@heroui/react'
import { FileDown, Layers } from 'lucide-react'

export function ExportDialog() {
  return (
    <div className="rounded-2xl border border-border bg-paper p-5 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h3 className="text-base font-bold text-ink flex items-center gap-2">
          <Layers className="h-4.5 w-4.5 text-accent" />
          生词本同步与导出
        </h3>
        <p className="text-xs text-ink-muted mt-1">
          支持一键导出适配 Anki 的 Tab 分隔符格式，或导出为 Kindle 词汇本格式。
        </p>
      </div>
      
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          className="rounded-full px-4 h-9 flex items-center gap-1.5 text-xs font-medium"
          /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
          render={(domProps: any) => <a {...domProps} href="/api/wordbook/export?format=txt" />}
        >
          <FileDown className="h-3.5 w-3.5" />
          导出 Anki (TXT)
        </Button>
        <Button
          variant="secondary"
          className="rounded-full px-4 h-9 flex items-center gap-1.5 text-xs font-medium"
          /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
          render={(domProps: any) => <a {...domProps} href="/api/wordbook/export?format=csv" />}
        >
          <FileDown className="h-3.5 w-3.5" />
          导出表格 (CSV)
        </Button>
      </div>
    </div>
  )
}
