'use client'

import { useRef, useState } from 'react'
import { Button } from '@heroui/react'
import { UploadCloud, CheckCircle2 } from 'lucide-react'

interface FileDropzoneProps {
  uploading: boolean
  onUpload: (file: File) => void
}

export function FileDropzone({ uploading, onUpload }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [fileSelected, setFileSelected] = useState<string | null>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      setFileSelected(file.name)
      onUpload(file)
    }
  }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setFileSelected(file.name)
      onUpload(file)
    }
    event.currentTarget.value = ''
  }

  return (
    <section 
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`rounded-[28px] border-2 border-dashed p-8 text-center transition-all ${
        isDragOver 
          ? 'border-accent bg-accent-bg' 
          : 'border-border bg-paper hover:border-accent/40'
      } shadow-xs relative`}
    >
      <div className="flex flex-col items-center justify-center py-4">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-bg text-accent animate-pulse">
          <UploadCloud className="h-7 w-7" />
        </div>
        
        <p className="font-sans text-xs uppercase tracking-[0.18em] text-accent font-semibold">Upload Workspace</p>
        <h2 className="mt-3 text-2xl font-semibold text-ink tracking-tight">导入真题文件</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
          拖拽文件到这里，或点击选择您的真题文件。支持 PDF、Word (.docx) 以及 PNG/JPG 扫描件。
        </p>

        <div className="mt-6 flex flex-col items-center gap-3">
          <Button 
            variant="primary" 
            onPress={() => inputRef.current?.click()} 
            isDisabled={uploading}
            className="px-6 py-5 rounded-full font-medium"
          >
            {uploading ? '正在解析并洗稿...' : '选择文件'}
          </Button>
          <span className="text-xs text-ink-muted/80">最大支持 50MB 文件</span>
        </div>

        {fileSelected && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-correct-bg border border-correct/20 px-4 py-1.5 text-xs font-medium text-correct-text">
            <CheckCircle2 className="h-3.5 w-3.5" />
            已选择: {fileSelected}
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.png,.jpg,.jpeg"
        className="hidden"
        onChange={handleChange}
      />
    </section>
  )
}
