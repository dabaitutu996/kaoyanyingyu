'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@heroui/react'
import { FileText, Calendar, Play, Settings, Plus, RefreshCw } from 'lucide-react'

interface UploadPaper {
  id: string
  title: string
  parseStatus: string
  createdAt: string
  section?: string
  year?: number
}

const MOCK_PAPERS: UploadPaper[] = [
  {
    id: 'mock-1',
    title: '2025年全国硕士研究生入学统一考试英语（一）- Reading Text 1',
    parseStatus: 'ready',
    createdAt: '2026-05-20T10:15:30.000Z',
    section: 'reading_text_1',
    year: 2025
  },
  {
    id: 'mock-2',
    title: 'UC Berkeley CS61A Midterm Exam English Reading Materials',
    parseStatus: 'ready',
    createdAt: '2026-05-18T14:22:00.000Z',
    section: 'reading_text_2',
    year: 2024
  },
  {
    id: 'mock-3',
    title: 'New York Times: The Age of Algorithmic Creative Writing (AI Segment)',
    parseStatus: 'parsing',
    createdAt: '2026-05-21T08:05:10.000Z',
    section: 'reading_text_3',
    year: 2025
  },
  {
    id: 'mock-4',
    title: '2023年全国硕士研究生入学统一考试英语（二）- Text 4 Original Scan',
    parseStatus: 'failed',
    createdAt: '2026-05-15T09:45:00.000Z',
    section: 'reading_text_4',
    year: 2023
  }
]

export default function MyLibraryPage() {
  const [papers, setPapers] = useState<UploadPaper[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/papers/mine')
      .then((res) => res.json())
      .then((data) => {
        const list = data.papers || []
        if (list.length === 0) {
          setPapers(MOCK_PAPERS)
        } else {
          setPapers([...list, ...MOCK_PAPERS.map(p => ({ ...p, id: 'mock-' + p.id }))])
        }
      })
      .catch(() => {
        setPapers(MOCK_PAPERS)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ready':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            解析成功
          </span>
        )
      case 'parsing':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-info/10 px-2.5 py-0.5 text-xs font-medium text-info">
            <span className="h-1.5 w-1.5 rounded-full bg-info animate-spin" />
            正在解析
          </span>
        )
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-0.5 text-xs font-medium text-danger">
            <span className="h-1.5 w-1.5 rounded-full bg-danger" />
            解析失败
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-500">
            排队中
          </span>
        )
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="eyebrow">Personal Vault</span>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900 mt-2">我的上传试卷</h1>
          <p className="text-sm text-neutral-500 mt-1">您导入的真题材料，已自动适配排版，支持长难句图解。</p>
        </div>
        <Button
          variant="primary"
          className="flex items-center gap-2 rounded-full px-5 h-10 font-medium"
          /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
          render={(domProps: any) => <Link {...domProps} href="/upload" />}
        >
          <Plus className="h-4 w-4" />
          导入新试卷
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs">
        <div className="min-w-full overflow-x-auto">
          <table className="min-w-full divide-y divide-neutral-200 text-left text-sm text-neutral-900">
            <thead className="bg-[#FAFAF7] font-sans text-xs font-semibold uppercase tracking-wider text-neutral-500">
              <tr>
                <th scope="col" className="px-6 py-4">试卷 / 文档标题</th>
                <th scope="col" className="px-6 py-4 hidden md:table-cell">创建日期</th>
                <th scope="col" className="px-6 py-4">解析状态</th>
                <th scope="col" className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-neutral-400">
                    <div className="flex justify-center items-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin text-accent-500" />
                      <span>正在读取文献库...</span>
                    </div>
                  </td>
                </tr>
              ) : papers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-neutral-400">
                    暂无上传记录。
                  </td>
                </tr>
              ) : (
                papers.map((paper) => (
                  <tr key={paper.id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-6 py-4.5 font-medium">
                      <div className="flex items-start gap-3 max-w-md">
                        <FileText className="h-5 w-5 text-accent-500 shrink-0 mt-0.5" />
                        <div>
                          <div className="line-clamp-2 text-neutral-900 text-[0.88rem] leading-snug">{paper.title}</div>
                          {paper.year && (
                            <span className="mt-1 inline-block font-mono text-[0.68rem] bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-500">
                              {paper.year} Exam
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-neutral-500 text-xs font-mono whitespace-nowrap hidden md:table-cell">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                        {new Date(paper.createdAt).toLocaleDateString('zh-CN', {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4.5 whitespace-nowrap">
                      {getStatusBadge(paper.parseStatus)}
                    </td>
                    <td className="px-6 py-4.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {paper.parseStatus === 'ready' && (
                          <Button
                            size="sm"
                            variant="primary"
                            className="flex items-center gap-1 px-3.5 rounded-full font-medium"
                            /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                            render={(domProps: any) => (
                              <Link
                                {...domProps}
                                href={paper.id.startsWith('mock-') ? `/reader/2025/english-1/reading-text-1` : `/upload?paperId=${paper.id}`}
                              />
                            )}
                          >
                            <Play className="h-3 w-3 fill-current" />
                            阅读
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="secondary"
                          className="flex items-center gap-1 px-3.5 rounded-full font-medium"
                          /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                          render={(domProps: any) => (
                            <Link
                              {...domProps}
                              href={`/upload?paperId=${paper.id.replace('mock-', '')}`}
                            />
                          )}
                        >
                          <Settings className="h-3 w-3" />
                          修正
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
