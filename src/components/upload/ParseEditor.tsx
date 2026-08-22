'use client'

import { useState, useEffect } from 'react'
import { Button } from '@heroui/react'
import { SECTIONS } from '@/lib/exam-set'
import { Eye, Edit3, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react'

interface Question {
  questionNumber?: number
  stem?: string
  options?: Record<string, string>
}

interface ParseEditorProps {
  paperId: string
  title: string
  section: string | null
  parsedData: Record<string, unknown> | null
  questions: Array<Record<string, unknown>>
}

export function ParseEditor({
  paperId,
  title,
  section,
  parsedData,
  questions,
}: ParseEditorProps) {
  const [draftTitle, setDraftTitle] = useState(title)
  const [draftSection, setDraftSection] = useState(section || 'reading_text_1')
  const [draftParsedData, setDraftParsedData] = useState(
    JSON.stringify(parsedData || { passage: '请输入文章内容...' }, null, 2),
  )
  const [draftQuestions, setDraftQuestions] = useState(
    JSON.stringify(
      questions.length > 0
        ? questions
        : [
            {
              questionNumber: 1,
              questionType: 'multiple_choice',
              stem: '这是第一道模拟题目的题干？',
              options: {
                A: '选项 A 的描述内容',
                B: '选项 B 的描述内容',
                C: '选项 C 的描述内容',
                D: '选项 D 的描述内容',
              },
            },
          ],
      null,
      2
    )
  )
  const [status, setStatus] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor')

  // Real-time parsed objects for live rendering
  const [livePassage, setLivePassage] = useState<string>('')
  const [liveQuestions, setLiveQuestions] = useState<Question[]>([])
  const [jsonError, setJsonError] = useState<string | null>(null)

  useEffect(() => {
    const parseData = () => {
      try {
        const parsed = JSON.parse(draftParsedData)
        setLivePassage(parsed.passage || '')
        setJsonError(null)
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        setJsonError(`文章 JSON 语法错误: ${msg}`)
      }
    }
    const timer = setTimeout(parseData, 0)
    return () => clearTimeout(timer)
  }, [draftParsedData])

  useEffect(() => {
    const parseQuestions = () => {
      try {
        const parsed = JSON.parse(draftQuestions)
        if (Array.isArray(parsed)) {
          setLiveQuestions(parsed)
          setJsonError(null)
        } else {
          setJsonError('题目 JSON 格式必须是数组')
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        setJsonError(`题目 JSON 语法错误: ${msg}`)
      }
    }
    const timer = setTimeout(parseQuestions, 0)
    return () => clearTimeout(timer)
  }, [draftQuestions])

  async function save() {
    setStatus('saving')
    try {
      const res = await fetch(`/api/papers/${paperId}/edit`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          title: draftTitle,
          section: draftSection,
          parsedData: JSON.parse(draftParsedData),
          questions: JSON.parse(draftQuestions),
        }),
      })

      if (res.ok) {
        setStatus('saved')
        setTimeout(() => setStatus(null), 3000)
      } else {
        setStatus('failed')
      }
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section className="rounded-[28px] border border-neutral-200 bg-paper p-6 shadow-sm overflow-hidden">
      {/* Header controls */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-5">
        <div>
          <p className="font-sans text-xs uppercase tracking-[0.18em] text-accent-500 font-semibold">AI Assistant</p>
          <h3 className="mt-1 text-2xl font-semibold text-neutral-900">智能试卷校验器</h3>
          <p className="text-xs text-neutral-500 mt-1">人工智能已自动分段，您可以在左侧手动修正，右侧将实时渲染渲染排版效果。</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-lg bg-neutral-100 p-1 md:hidden">
            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === 'editor' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500'
              }`}
            >
              <Edit3 className="h-3 w-3" />
              编辑
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                activeTab === 'preview' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500'
              }`}
            >
              <Eye className="h-3 w-3" />
              预览
            </button>
          </div>
          <Button 
            variant="primary"
            onPress={() => void save()} 
            isDisabled={status === 'saving' || !!jsonError}
            className="px-6 rounded-full font-medium"
          >
            {status === 'saving' ? (
              <span className="flex items-center gap-1.5">
                <RefreshCw className="h-3 w-3 animate-spin" /> 保存中...
              </span>
            ) : status === 'saved' ? (
              <span className="flex items-center gap-1.5">
                <CheckCircle className="h-3 w-3 text-white" /> 已保存
              </span>
            ) : '保存修改'}
          </Button>
        </div>
      </div>

      {jsonError && (
        <div className="mb-4 flex items-center gap-2 rounded-2xl bg-wrong/10 border border-wrong/20 px-4 py-3 text-xs text-wrong">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{jsonError}</span>
        </div>
      )}

      {/* Side by Side Split Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Side: Editor */}
        <div className={`space-y-4 ${activeTab === 'editor' ? 'block' : 'hidden lg:block'}`}>
          <div className="rounded-2xl border border-neutral-100 bg-neutral-50/50 p-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <label className="flex flex-col gap-1.5 md:col-span-2">
                <span className="text-xs font-semibold text-neutral-500 font-sans tracking-wider uppercase">试卷标题</span>
                <input
                  value={draftTitle}
                  onChange={(event) => setDraftTitle(event.target.value)}
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-accent"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-neutral-500 font-sans tracking-wider uppercase">Section 属性</span>
                <select
                  value={draftSection}
                  onChange={(event) => setDraftSection(event.target.value)}
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-accent"
                >
                  {SECTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-neutral-500 font-sans tracking-wider uppercase">文章内容 (parsedData JSON)</span>
              <textarea
                value={draftParsedData}
                onChange={(event) => setDraftParsedData(event.target.value)}
                className="min-h-[200px] rounded-2xl border border-neutral-200 bg-white px-4 py-3 font-mono text-[0.72rem] leading-relaxed text-neutral-800 focus:outline-accent focus:ring-1 focus:ring-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-neutral-500 font-sans tracking-wider uppercase">真题题库 (questions JSON)</span>
              <textarea
                value={draftQuestions}
                onChange={(event) => setDraftQuestions(event.target.value)}
                className="min-h-[220px] rounded-2xl border border-neutral-200 bg-white px-4 py-3 font-mono text-[0.72rem] leading-relaxed text-neutral-800 focus:outline-accent focus:ring-1 focus:ring-accent"
              />
            </label>
          </div>
        </div>

        {/* Right Side: Rendered Live Preview */}
        <div className={`space-y-4 ${activeTab === 'preview' ? 'block' : 'hidden lg:block'}`}>
          <div className="rounded-2xl border border-neutral-200 bg-paper p-6 min-h-[500px] max-h-[640px] overflow-y-auto paper-shadow relative">
            {/* Watermark/Ribbon */}
            <div className="absolute top-0 right-0 rounded-bl-xl bg-accent-500 px-3 py-1 text-[0.62rem] font-bold uppercase tracking-wider text-white">
              Live Preview
            </div>

            {/* Paper Header */}
            <div className="text-center mb-6 pb-4 border-b border-neutral-200/80">
              <span className="eyebrow scale-90 origin-center mb-2">Parsed Exam</span>
              <h2 className="text-xl font-bold text-neutral-900 mt-1">{draftTitle}</h2>
              <p className="text-[0.75rem] text-neutral-500 font-mono mt-1">Section: {draftSection}</p>
            </div>

            {/* Rendered Passage */}
            <div className="prose prose-stone max-w-none">
              <h3 className="text-sm font-bold text-neutral-900 mb-3 tracking-wide">阅读材料</h3>
              <p className="font-serif text-[1rem] leading-relaxed text-neutral-900 text-justify whitespace-pre-wrap bg-neutral-100/30 p-4 rounded-xl border border-neutral-200/60 mb-6 shadow-xs">
                {livePassage || '正在等待输入文章内容...'}
              </p>
            </div>

            {/* Rendered Questions */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-neutral-900 tracking-wide">试题预览</h3>
              {liveQuestions.length > 0 ? (
                liveQuestions.map((q, idx) => (
                  <div key={idx} className="rounded-xl border border-neutral-200 bg-white p-4 shadow-xs">
                    <p className="text-[0.88rem] font-semibold text-neutral-900 leading-snug">
                      {q.questionNumber || idx + 1}. {q.stem}
                    </p>
                    {q.options && typeof q.options === 'object' && (
                      <div className="mt-3 grid gap-2 grid-cols-1 sm:grid-cols-2">
                        {Object.entries(q.options).map(([letter, text]) => (
                          <div
                            key={letter}
                            className="rounded-lg border border-neutral-100 bg-neutral-100/50 px-3 py-2 text-[0.78rem] text-neutral-700 flex items-start gap-1.5"
                          >
                            <span className="font-bold text-accent-500 font-mono">{letter}.</span>
                            <span>{text}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-xs text-neutral-400">暂无题目内容预览</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
