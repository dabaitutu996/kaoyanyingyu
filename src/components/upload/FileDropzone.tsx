'use client'

import { useRef } from 'react'
import { Button } from '@/components/ui/button'

interface FileDropzoneProps {
  uploading: boolean
  onUpload: (file: File) => void
}

export function FileDropzone({ uploading, onUpload }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <section className="rounded-[28px] border border-dashed border-border bg-paper p-6 shadow-sm">
      <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Upload</p>
      <h2 className="mt-3 text-2xl font-semibold text-ink">上传 PDF / Word / 图片</h2>
      <p className="mt-2 text-sm leading-7 text-ink-light">
        上传后会自动进入解析队列。若未配置 R2 凭证，接口会按仓库规则返回“文件存储未配置”。
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => inputRef.current?.click()} disabled={uploading}>
          {uploading ? '上传中...' : '选择文件'}
        </Button>
      </div>

      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) onUpload(file)
          event.currentTarget.value = ''
        }}
      />
    </section>
  )
}
