'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { PolishButton } from '@/components/upload/PolishButton'
import { FileDropzone } from '@/components/upload/FileDropzone'
import { ParseEditor } from '@/components/upload/ParseEditor'
import { ParseStatusCard } from '@/components/upload/ParseStatusCard'

interface ParseStatusResponse {
  paper: {
    id: string
    title: string
    section: string | null
    parseStatus: string
    parsedData: Record<string, unknown> | null
  } | null
  questions: Array<Record<string, unknown>>
}

export default function UploadPage() {
  const searchParams = useSearchParams()
  const [paperId, setPaperId] = useState<string | null>(searchParams.get('paperId'))
  const [statusData, setStatusData] = useState<ParseStatusResponse | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!paperId) return

    let stopped = false
    let timer: ReturnType<typeof setTimeout> | null = null

    const poll = async () => {
      const res = await fetch(`/api/parse/${paperId}/status`)
      const data = (await res.json()) as ParseStatusResponse
      if (stopped) return
      setStatusData(data)

      if (data.paper?.parseStatus === 'pending' || data.paper?.parseStatus === 'parsing') {
        timer = setTimeout(() => void poll(), 2000)
      }
    }

    void poll()

    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
    }
  }, [paperId])

  async function handleUpload(file: File) {
    setUploading(true)
    setError(null)

    const form = new FormData()
    form.set('file', file)

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: form,
    })

    const data = await res.json().catch(() => null)
    if (!res.ok || !data?.paperId) {
      setError(data?.error || 'upload_failed')
      setUploading(false)
      return
    }

    setPaperId(data.paperId)
    setUploading(false)
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
      <div className="space-y-3">
        <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">M2 Upload</p>
        <h1 className="text-3xl font-semibold text-ink">上传与解析</h1>
      </div>

      <PolishButton />

      <FileDropzone uploading={uploading} onUpload={(file) => void handleUpload(file)} />
      {error ? <div className="rounded-2xl border border-wrong/20 bg-white p-4 text-sm text-wrong">{error}</div> : null}

      {statusData?.paper ? (
        <>
          <ParseStatusCard
            status={statusData.paper.parseStatus}
            onRetry={() => {
              void fetch(`/api/parse/${statusData.paper?.id}`, { method: 'POST' })
            }}
          />
          <ParseEditor
            paperId={statusData.paper.id}
            title={statusData.paper.title}
            section={statusData.paper.section}
            parsedData={statusData.paper.parsedData}
            questions={statusData.questions}
          />
        </>
      ) : null}
    </div>
  )
}
