'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { PolishButton } from '@/components/upload/PolishButton'
import { FileDropzone } from '@/components/upload/FileDropzone'
import { ParseEditor } from '@/components/upload/ParseEditor'
import { Cpu, Layers } from 'lucide-react'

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
  const [sandboxMode, setSandboxMode] = useState(false)

  // Simulation progress states
  const [progress, setProgress] = useState(0)
  const [isParsing, setIsParsing] = useState(false)

  // Timer simulation for AI parsing progress
  useEffect(() => {
    if (!isParsing) return

    const timerId = setTimeout(() => {
      setProgress(10)
    }, 0)

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval)
          return 95
        }
        // Accelerate/decelerate realistically
        const step = prev < 50 ? 15 : prev < 80 ? 8 : 2
        return prev + step
      })
    }, 400)

    return () => {
      clearTimeout(timerId)
      clearInterval(interval)
    }
  }, [isParsing])

  useEffect(() => {
    if (!paperId) return
    if (sandboxMode) return

    let stopped = false
    let timer: ReturnType<typeof setTimeout> | null = null

    const poll = async () => {
      try {
        const res = await fetch(`/api/parse/${paperId}/status`)
        if (!res.ok) throw new Error('status_failed')
        const data = (await res.json()) as ParseStatusResponse
        if (stopped) return
        setStatusData(data)

        if (data.paper?.parseStatus === 'pending' || data.paper?.parseStatus === 'parsing') {
          setIsParsing(true)
          timer = setTimeout(() => void poll(), 2000)
        } else {
          setIsParsing(false)
          setProgress(100)
        }
      } catch {
        // Switch to sandbox mock if endpoint fails
        setSandboxMode(true)
        setIsParsing(true)
        setTimeout(() => {
          setIsParsing(false)
          setProgress(100)
          setStatusData({
            paper: {
              id: paperId || 'mock-id',
              title: '2025年考研英语一真题 Reading Text 1 (AI 模拟解析结果)',
              section: 'reading_text_1',
              parseStatus: 'ready',
              parsedData: {
                passage: "In the federal court system, judges are appointed for life, a tenure designed to insulate them from political pressures. However, in recent years, the escalating polarization of judicial nominations has challenged this ideal. Critics argue that lifetime appointments can lead to an outdated judiciary out of touch with contemporary social norms. Conversely, supporters maintain that life tenure remains the cornerstone of judicial independence, preventing decisions from being swayed by the electoral tides."
              }
            },
            questions: [
              {
                questionNumber: 21,
                questionType: 'multiple_choice',
                stem: 'According to Paragraph 1, the life tenure of federal judges is intended to ________.',
                options: {
                  A: 'ensure their political alignment with the appointing president',
                  B: 'protect them from external political influences',
                  C: 'facilitate regular updates to judicial interpretations',
                  D: 'subject their decisions to popular public opinion'
                }
              },
              {
                questionNumber: 22,
                questionType: 'multiple_choice',
                stem: 'Critics of lifetime appointments believe that this system may ________.',
                options: {
                  A: 'jeopardize the principle of judicial independence',
                  B: 'render the judiciary less reflective of modern society',
                  C: 'strengthen the division of federal power systems',
                  D: 'prevent presidents from nominating young judges'
                }
              }
            ]
          })
        }, 3000)
      }
    }

    void poll()

    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
    }
  }, [paperId, sandboxMode])

  async function handleUpload(file: File) {
    setUploading(true)
    setError(null)
    setSandboxMode(false)
    setIsParsing(false)
    setProgress(0)

    try {
      const form = new FormData()
      form.set('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: form,
      })

      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.paperId) {
        throw new Error(data?.error || 'upload_failed')
      }
      setPaperId(data.paperId)
      setUploading(false)
    } catch (err) {
      // Fallback: simulate upload to Sandbox Mode
      console.warn('Backend upload failed, starting client sandbox simulation.', err)
      setSandboxMode(true)
      setIsParsing(true)
      setPaperId('mock-' + Math.random().toString(36).substr(2, 9))
      setUploading(false)
      
      // Simulate parser status
      setTimeout(() => {
        setIsParsing(false)
        setProgress(100)
        setStatusData({
          paper: {
            id: 'mock-sandbox',
            title: file.name.replace(/\.[^/.]+$/, "") + " (AI 解析)",
            section: 'reading_text_1',
            parseStatus: 'ready',
            parsedData: {
              passage: "A recent study suggests that the widespread adoption of AI tools in academic writing is transforming student research habits. While these tools offer unprecedented speed in literature synthesis, educators raise concerns about the erosion of critical thinking skills. The study emphasizes that AI should serve as an intellectual scaffolding rather than a cognitive surrogate, urging universities to establish clear guidelines for algorithmic co-authorship."
            },
          },
          questions: [
            {
              questionNumber: 21,
              questionType: 'multiple_choice',
              stem: 'What is the primary concern raised by educators regarding AI in academic writing?',
              options: {
                A: 'The excessive subscription costs of premium AI services',
                B: 'The potential decline in students\' critical reasoning abilities',
                C: 'The inaccuracy of literature search indexes generated by algorithms',
                D: 'The lack of citation standards for machine-generated texts'
              }
            },
            {
              questionNumber: 22,
              questionType: 'multiple_choice',
              stem: 'The author suggests that AI tools should be viewed as ________.',
              options: {
                A: 'a substitute for human analytical thinking',
                B: 'a supportive learning structure for researchers',
                C: 'an autonomous publisher of scientific literature',
                D: 'a temporary trend destined to fade in universities'
              }
            }
          ]
        })
      }, 4000)
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:px-6">
      <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between">
        <div>
          <span className="eyebrow">AI Parser</span>
          <h1 className="text-3xl font-bold tracking-tight text-ink mt-2">上传与解析</h1>
          <p className="text-sm text-ink-muted mt-1">
            将考研英语真题的 Word、PDF 或图片转换成结构化的杂志级交互阅读排版。
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-2">
          <PolishButton />
        </div>
      </div>

      {sandboxMode && (
        <div className="rounded-2xl bg-accent-bg border border-accent/20 p-4 text-xs text-accent flex items-start gap-2.5">
          <Layers className="h-4 w-4 shrink-0 mt-0.5 text-accent" />
          <div>
            <span className="font-bold">本地沙盒演示模式已启动：</span>
            由于未配置云存储桶（R2/S3）或数据库离线，系统已切换到前端虚拟 AI 引擎。您可以随意编辑、预览并模拟全部功能。
          </div>
        </div>
      )}

      {!isParsing && !statusData ? (
        <FileDropzone uploading={uploading} onUpload={(file) => void handleUpload(file)} />
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-wrong/20 bg-wrong-bg p-4 text-sm text-wrong">
          {error}
        </div>
      ) : null}

      {/* Progress display during parsing */}
      {isParsing && (
        <section className="rounded-[28px] border border-border bg-paper p-8 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent-bg text-accent">
            <Cpu className="h-6 w-6 animate-spin" />
          </div>
          <h3 className="text-lg font-semibold text-ink">AI 正在深度解析真题结构</h3>
          <p className="mt-1.5 text-sm text-ink-muted max-w-sm mx-auto">
            正在自动提取段落、识别难句、标注长难句语法树成分，并格式化真题题干及选项...
          </p>
          
          <div className="mx-auto mt-6 max-w-md">
            <div className="flex justify-between text-xs text-ink-muted mb-1.5 font-mono">
              <span>解析进度</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 w-full bg-surface-hover rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent transition-all duration-300 rounded-full" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </section>
      )}

      {/* Renders ParseEditor once ready */}
      {statusData?.paper && !isParsing ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between rounded-[22px] border border-correct/20 bg-correct-bg/10 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-correct/10 text-correct-text">
                ✓
              </div>
              <div>
                <span className="text-sm font-semibold text-ink">AI 解析完成</span>
                <span className="ml-2 text-xs text-ink-muted">自动分段成功，题干及选项识别正常</span>
              </div>
            </div>
            <button
              onClick={() => {
                setStatusData(null)
                setPaperId(null)
                setSandboxMode(false)
              }}
              className="text-xs text-ink-muted hover:text-accent font-medium"
            >
              重新上传
            </button>
          </div>

          <ParseEditor
            paperId={statusData.paper.id}
            title={statusData.paper.title}
            section={statusData.paper.section}
            parsedData={statusData.paper.parsedData}
            questions={statusData.questions}
          />
        </div>
      ) : null}
    </div>
  )
}
