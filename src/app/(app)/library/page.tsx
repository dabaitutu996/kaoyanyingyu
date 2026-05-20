'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface UploadPaper {
  id: string
  title: string
  parseStatus: string
  createdAt: string
}

export default function MyLibraryPage() {
  const [papers, setPapers] = useState<UploadPaper[]>([])

  useEffect(() => {
    fetch('/api/papers/mine')
      .then((res) => res.json())
      .then((data) => setPapers(data.papers || []))
      .catch(() => setPapers([]))
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      <div className="mb-6 space-y-3">
        <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">My Library</p>
        <h1 className="text-3xl font-semibold text-ink">我的上传试卷</h1>
      </div>

      <div className="grid gap-4">
        {papers.map((paper) => (
          <Link
            key={paper.id}
            href={`/upload?paperId=${paper.id}`}
            className="rounded-[24px] border border-border bg-paper p-5 shadow-sm transition hover:border-accent/15"
          >
            <h2 className="text-lg font-semibold text-ink">{paper.title}</h2>
            <p className="mt-2 text-sm text-ink-light">状态：{paper.parseStatus}</p>
            <p className="mt-1 text-xs text-ink-muted">{new Date(paper.createdAt).toLocaleString()}</p>
          </Link>
        ))}
        {papers.length === 0 ? (
          <div className="rounded-[24px] border border-border bg-paper p-5 text-sm text-ink-muted shadow-sm">
            暂无上传记录。
          </div>
        ) : null}
      </div>
    </div>
  )
}
