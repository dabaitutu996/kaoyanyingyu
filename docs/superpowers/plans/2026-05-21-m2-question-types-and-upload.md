# M2 Question Types + Upload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让 reader 真正读 `papers`/`questions` 表数据并支持完整题型（阅读 ABCD、完形填空、新题型、翻译/写作只读），实现用户上传 PDF/Word/图片并自动解析为可答题试卷，录入近 10 年真题种子数据。

**Architecture:** 阅读器从 SAMPLE_DATA 切换到 server-side 取 `papers`+`questions`，按 `question_type` 走不同渲染分支。上传走 multipart → Cloudflare R2 存储（S3 兼容 API） → 异步 worker（Next.js 进程内任务队列）解析。解析器优先正则，对扫描件用百度 OCR。

**Tech Stack:** Next.js 15 Route Handlers, mammoth (Word), pdf-parse (PDF 文本层), pdf2pic/sharp (PDF→图片), 百度 OCR (扫描件), Cloudflare R2 + AWS S3 SDK, 正则解析器（自研）

**前置**：M1 已合并，13 张数据库表已建好，dev 流程正常。

---

## File Structure

```text
exam-reader-prototype/
├── src/
│   ├── app/
│   │   ├── (app)/
│   │   │   ├── library/page.tsx                 (新，个人试卷库)
│   │   │   ├── upload/page.tsx                  (新，上传+编辑入口)
│   │   │   └── reader/[year]/[exam]/[section]/page.tsx (改造，接真实数据)
│   │   │
│   │   └── api/
│   │       ├── papers/[id]/route.ts             (新，单卷详情)
│   │       ├── papers/[id]/questions/route.ts   (新，题目列表)
│   │       ├── papers/mine/route.ts             (新，我的上传)
│   │       ├── upload/route.ts                  (新，接收文件)
│   │       ├── parse/[paperId]/route.ts         (新，触发解析)
│   │       ├── parse/[paperId]/status/route.ts  (新，轮询状态)
│   │       └── papers/[id]/edit/route.ts        (新，手动编辑)
│   │
│   ├── components/
│   │   ├── reader/
│   │   │   ├── ReadingTextRenderer.tsx          (新，阅读题型)
│   │   │   ├── ClozeRenderer.tsx                (新，完形题型)
│   │   │   ├── NewQuestionRenderer.tsx          (新，新题型)
│   │   │   ├── ReadOnlySection.tsx              (新，翻译/写作只读展示)
│   │   │   └── QuestionTypeRouter.tsx           (新，按 question_type 分发)
│   │   └── upload/
│   │       ├── FileDropzone.tsx                 (新)
│   │       ├── ParseStatusCard.tsx              (新)
│   │       └── ParseEditor.tsx                  (新，左原文/右结构预览)
│   │
│   ├── lib/
│   │   ├── r2.ts                                (新，Cloudflare R2 客户端，S3 兼容)
│   │   ├── ocr.ts                               (新，百度 OCR 封装)
│   │   ├── parser/
│   │   │   ├── index.ts                         (新，解析入口)
│   │   │   ├── extract-text.ts                  (新，docx/pdf 提取文本)
│   │   │   ├── regex-rules.ts                   (新，题号/选项/段落规则)
│   │   │   ├── classify.ts                      (新，判定 section)
│   │   │   └── types.ts                         (新)
│   │   ├── quota.ts                             (新，上传配额校验)
│   │   └── job-queue.ts                         (新，进程内异步队列)
│   │
│   └── (其余沿用 M1)
│
└── scripts/
    └── import-official-papers/                  (新，批量录入近 10 年真题)
        ├── README.md
        ├── data/                                (年份 JSON 文件目录)
        └── import.mjs
```

---

## Phase 1: 真实数据替换阅读器（让 reader 不再用 SAMPLE_DATA）

### Task 1: GET /api/papers/[id]

**Files:**
- Create: `src/app/api/papers/[id]/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const row = (await db.select().from(papers).where(eq(papers.id, id)).limit(1))[0]
  if (!row) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  // 个人上传卷需权限校验
  if (row.source === 'user_upload') {
    const user = await getSessionUser()
    if (!user || row.ownerUserId !== user.id) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 })
    }
  }
  return NextResponse.json({ paper: row })
}
```

- [ ] **Step 2: 提交**

```bash
git checkout -b m2-question-types
git add -A
git commit -m "feat: GET /api/papers/[id] with ownership check"
```

---

### Task 2: GET /api/papers/[id]/questions

**Files:**
- Create: `src/app/api/papers/[id]/questions/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { questions, papers } from '@/db/schema'
import { eq, asc } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const paper = (await db.select().from(papers).where(eq(papers.id, id)).limit(1))[0]
  if (!paper) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  if (paper.source === 'user_upload') {
    const user = await getSessionUser()
    if (!user || paper.ownerUserId !== user.id) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 })
    }
  }

  const list = await db
    .select()
    .from(questions)
    .where(eq(questions.paperId, id))
    .orderBy(asc(questions.questionNumber))

  return NextResponse.json({ questions: list })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: GET /api/papers/[id]/questions ordered by question_number"
```

---

### Task 3: 把试卷库路由从 section 字符串改为 paperId（保留人类可读 URL）

**Files:**
- Modify: `src/app/(app)/reader/[year]/[exam]/[section]/page.tsx`

由于 URL `/reader/2024/english-1/reading_text_1` 是用户可记忆的形式，我们保留 URL，但内部用这三段 + 用户上下文反查 paper.id。

- [ ] **Step 1: 写一个解析 URL → paper 的工具**

Create: `src/lib/paper-resolver.ts`

```typescript
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { and, eq, isNull } from 'drizzle-orm'

export async function resolvePaperByUrl(year: string, examUrlSeg: string, section: string) {
  const yearN = Number(year)
  if (!Number.isFinite(yearN)) return null
  const examType = examUrlSeg.replace('english-', 'english_')
  if (examType !== 'english_1' && examType !== 'english_2') return null

  const row = (await db
    .select()
    .from(papers)
    .where(
      and(
        eq(papers.year, yearN),
        eq(papers.examType, examType),
        eq(papers.section, section),
        eq(papers.source, 'official'),
        isNull(papers.ownerUserId),
      ),
    )
    .limit(1))[0]
  return row ?? null
}
```

- [ ] **Step 2: 改造 reader 页面让它先 server-side 取 paper，再传给 client**

替换 `src/app/(app)/reader/[year]/[exam]/[section]/page.tsx` 为：

```typescript
import { notFound } from 'next/navigation'
import { resolvePaperByUrl } from '@/lib/paper-resolver'
import { ReaderShell } from '@/components/reader/ReaderShell'

export default async function ReaderPage({
  params,
}: {
  params: Promise<{ year: string; exam: string; section: string }>
}) {
  const { year, exam, section } = await params
  const paper = await resolvePaperByUrl(year, exam, section)
  if (!paper) notFound()
  return <ReaderShell paperId={paper.id} />
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "refactor: reader page resolves paper server-side"
```

---

### Task 4: 抽出 ReaderShell（占位，后续 tasks 填充）

**Files:**
- Create: `src/components/reader/ReaderShell.tsx`

- [ ] **Step 1: 写最小可用 shell（先只展示 paper info 和 questions 列表）**

```typescript
'use client'

import { useEffect, useState } from 'react'

interface Paper {
  id: string
  title: string
  section: string
  isInteractive: boolean
  parsedData: { passage?: string } | null
}

interface Question {
  id: string
  questionNumber: number
  questionType: string
  stem: string
  options: Record<string, string> | null
  correctAnswer: unknown
}

export function ReaderShell({ paperId }: { paperId: string }) {
  const [paper, setPaper] = useState<Paper | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`/api/papers/${paperId}`).then((r) => r.json()),
      fetch(`/api/papers/${paperId}/questions`).then((r) => r.json()),
    ])
      .then(([p, q]) => {
        setPaper(p.paper)
        setQuestions(q.questions || [])
      })
      .finally(() => setLoading(false))
  }, [paperId])

  if (loading) return <div className="p-6">加载中…</div>
  if (!paper) return <div className="p-6">试卷未找到</div>

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-xl font-semibold mb-4">{paper.title}</h1>
      <pre className="text-xs text-gray-500 overflow-auto bg-gray-50 p-2 mb-4">
        {JSON.stringify({ section: paper.section, isInteractive: paper.isInteractive }, null, 2)}
      </pre>
      <ul className="space-y-2">
        {questions.map((q) => (
          <li key={q.id} className="border rounded p-3">
            <p className="font-medium">Q{q.questionNumber} ({q.questionType})</p>
            <p className="text-sm mt-1">{q.stem}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

- [ ] **Step 2: 验证 reader 能从数据库取数据（即使是空 questions 列表）**

Run: `npm run dev`
访问 `http://localhost:3000/reader/2024/english-1/reading_text_1`
Expected: 看到 paper.title 和"加载中"消失。questions 列表可能为空（因为 M1 seed 没插 questions）。

按 Ctrl+C 停止。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: minimal ReaderShell fetches paper+questions from API"
```

---

### Task 5: 种几道阅读题用于 reader 测试

**Files:**
- Create: `scripts/seed-sample-questions.mjs`

- [ ] **Step 1: 创建脚本（给 2024 英语一 reading_text_1 种 5 道单选题）**

```javascript
import 'dotenv/config'
import pg from 'pg'

const { Pool } = pg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const passage = `Researchers from the University of Oxford have found that...`
const items = [
  { n: 1, stem: "According to the passage, what motivated the research?",
    options: { A: 'Curiosity', B: 'Funding', C: 'Demand', D: 'Tradition' }, ans: 'A' },
  { n: 2, stem: "The author's tone is best described as ___.",
    options: { A: 'critical', B: 'neutral', C: 'optimistic', D: 'ironic' }, ans: 'B' },
  { n: 3, stem: "Which is NOT mentioned as a benefit?",
    options: { A: 'Speed', B: 'Accuracy', C: 'Cost', D: 'Privacy' }, ans: 'D' },
  { n: 4, stem: "The word 'substantial' (Line 4) most likely means ___.",
    options: { A: 'small', B: 'significant', C: 'rare', D: 'temporary' }, ans: 'B' },
  { n: 5, stem: "The passage is mainly about ___.",
    options: { A: 'history', B: 'a new method', C: 'a survey', D: 'a controversy' }, ans: 'B' },
]

async function main() {
  const paperRow = (await pool.query(
    `SELECT id FROM papers WHERE year=2024 AND exam_type='english_1' AND section='reading_text_1' AND source='official' LIMIT 1`,
  )).rows[0]
  if (!paperRow) { console.error('paper not seeded; run seed-official-papers first'); process.exit(1) }

  // 写 parsed_data 含原文
  await pool.query(`UPDATE papers SET parsed_data = $1 WHERE id = $2`, [JSON.stringify({ passage }), paperRow.id])

  // 清空已有 questions 再插
  await pool.query(`DELETE FROM questions WHERE paper_id = $1`, [paperRow.id])
  for (const q of items) {
    await pool.query(
      `INSERT INTO questions (paper_id, question_number, question_type, stem, options, correct_answer)
       VALUES ($1, $2, 'single_choice', $3, $4, $5)`,
      [paperRow.id, q.n, q.stem, JSON.stringify(q.options), JSON.stringify(q.ans)],
    )
  }
  console.log('seeded 5 reading questions to 2024 english_1 text 1')
  await pool.end()
}

main().catch((e) => { console.error(e); process.exit(1) })
```

- [ ] **Step 2: 运行 seed**

Run: `node scripts/seed-sample-questions.mjs`
Expected: 控制台 `seeded 5 reading questions...`

- [ ] **Step 3: 提交**

```bash
git add scripts/seed-sample-questions.mjs
git commit -m "feat: add sample reading questions seed script"
```

---

### Task 6: ReadingTextRenderer 组件（阅读题型）

**Files:**
- Create: `src/components/reader/ReadingTextRenderer.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { useState } from 'react'

interface Question {
  id: string
  questionNumber: number
  stem: string
  options: Record<string, string> | null
}

interface Props {
  passage: string
  questions: Question[]
  answers: Record<string, string>
  onAnswer: (qid: string, letter: string) => void
}

export function ReadingTextRenderer({ passage, questions, answers, onAnswer }: Props) {
  return (
    <article className="flex flex-col gap-6">
      <section className="leading-relaxed text-[1.05rem] text-ink whitespace-pre-wrap">
        {passage}
      </section>
      <section className="flex flex-col gap-4">
        {questions.map((q) => (
          <div key={q.id} className="border-l-2 border-gray-200 pl-4">
            <p className="font-medium">
              {q.questionNumber}. {q.stem}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-2">
              {q.options &&
                Object.entries(q.options).map(([letter, text]) => (
                  <button
                    key={letter}
                    onClick={() => onAnswer(q.id, letter)}
                    className={`text-left text-sm px-3 py-1.5 rounded border ${
                      answers[q.id] === letter ? 'bg-black text-white border-black' : 'hover:bg-gray-50'
                    }`}
                  >
                    {letter}. {text}
                  </button>
                ))}
            </div>
          </div>
        ))}
      </section>
    </article>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add ReadingTextRenderer for single-choice reading questions"
```

---

### Task 7: ClozeRenderer 组件（完形填空）

**Files:**
- Create: `src/components/reader/ClozeRenderer.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

interface Question {
  id: string
  questionNumber: number
  options: Record<string, string> | null
  positionAnchor: { blankIndex: number } | null
}

interface Props {
  passage: string  // 含 [[1]] [[2]] ... 占位
  questions: Question[]
  answers: Record<string, string>
  onAnswer: (qid: string, letter: string) => void
}

export function ClozeRenderer({ passage, questions, answers, onAnswer }: Props) {
  // 拆分 passage 按 [[n]] 占位
  const parts = passage.split(/\[\[(\d+)\]\]/)
  // parts: text, n, text, n, text, ...
  const qByNum = new Map(questions.map((q) => [q.questionNumber, q]))

  return (
    <article className="leading-relaxed text-[1.05rem]">
      {parts.map((part, idx) => {
        if (idx % 2 === 0) return <span key={idx}>{part}</span>
        const n = Number(part)
        const q = qByNum.get(n)
        if (!q) return <span key={idx}>____</span>
        const selected = answers[q.id]
        return (
          <select
            key={idx}
            value={selected || ''}
            onChange={(e) => onAnswer(q.id, e.target.value)}
            className="inline-block mx-1 px-1 border-b border-gray-400 bg-yellow-50 text-sm"
          >
            <option value="">{`(${n})`}</option>
            {q.options &&
              Object.entries(q.options).map(([letter, text]) => (
                <option key={letter} value={letter}>
                  {letter}. {text}
                </option>
              ))}
          </select>
        )
      })}
    </article>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add ClozeRenderer with inline dropdown blanks"
```

---

### Task 8: NewQuestionRenderer 组件（七选五）

**Files:**
- Create: `src/components/reader/NewQuestionRenderer.tsx`

- [ ] **Step 1: 创建组件（V1 用选择，不做拖拽）**

```typescript
'use client'

interface Question {
  id: string
  questionNumber: number
  stem: string  // 上下文段落
  options: Record<string, string> | null  // A-G 候选
}

interface Props {
  questions: Question[]
  candidates: Record<string, string>  // A-G 全套候选
  answers: Record<string, string>
  onAnswer: (qid: string, letter: string) => void
}

export function NewQuestionRenderer({ questions, candidates, answers, onAnswer }: Props) {
  return (
    <article className="flex flex-col gap-6">
      <section className="bg-gray-50 p-4 rounded text-sm">
        <p className="font-semibold mb-2">候选句子（A-G）</p>
        <ul className="space-y-1">
          {Object.entries(candidates).map(([letter, text]) => (
            <li key={letter}>
              <span className="font-mono mr-2">{letter}.</span>
              {text}
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-4">
        {questions.map((q) => (
          <div key={q.id} className="border-l-2 border-gray-200 pl-4">
            <p className="text-sm">{q.stem}</p>
            <div className="mt-2">
              <label className="text-xs text-gray-500 mr-2">填入：</label>
              <select
                value={answers[q.id] || ''}
                onChange={(e) => onAnswer(q.id, e.target.value)}
                className="border rounded px-2 py-1 text-sm"
              >
                <option value="">--</option>
                {Object.keys(candidates).map((letter) => (
                  <option key={letter} value={letter}>
                    {letter}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}
      </section>
    </article>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add NewQuestionRenderer (seven-choose-five, dropdown for V1)"
```

---

### Task 9: ReadOnlySection 组件（翻译/写作）

**Files:**
- Create: `src/components/reader/ReadOnlySection.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { useState } from 'react'

interface Props {
  passage: string                 // 原题/原文
  referenceText: string | null    // 参考译文 / 范文
  kind: 'translation' | 'writing'
}

export function ReadOnlySection({ passage, referenceText, kind }: Props) {
  const [showRef, setShowRef] = useState(false)
  return (
    <article className="flex flex-col gap-4">
      <section className="leading-relaxed whitespace-pre-wrap">{passage}</section>
      {referenceText && (
        <section>
          <button
            onClick={() => setShowRef((v) => !v)}
            className="text-sm text-blue-600 hover:underline"
          >
            {showRef ? '收起' : (kind === 'translation' ? '查看参考译文' : '查看参考范文')}
          </button>
          {showRef && (
            <div className="mt-2 p-3 bg-gray-50 rounded text-sm whitespace-pre-wrap">
              {referenceText}
            </div>
          )}
        </section>
      )}
    </article>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add ReadOnlySection for translation/writing sections"
```

---

### Task 10: QuestionTypeRouter（按 section 分发渲染器）

**Files:**
- Create: `src/components/reader/QuestionTypeRouter.tsx`

- [ ] **Step 1: 创建路由组件**

```typescript
'use client'

import { ReadingTextRenderer } from './ReadingTextRenderer'
import { ClozeRenderer } from './ClozeRenderer'
import { NewQuestionRenderer } from './NewQuestionRenderer'
import { ReadOnlySection } from './ReadOnlySection'

interface Paper {
  section: string
  parsedData: {
    passage?: string
    candidates?: Record<string, string>
    referenceText?: string
  } | null
}

interface Question {
  id: string
  questionNumber: number
  questionType: string
  stem: string
  options: Record<string, string> | null
  positionAnchor: { blankIndex: number } | null
}

interface Props {
  paper: Paper
  questions: Question[]
  answers: Record<string, string>
  onAnswer: (qid: string, letter: string) => void
}

export function QuestionTypeRouter({ paper, questions, answers, onAnswer }: Props) {
  const passage = paper.parsedData?.passage || ''

  if (paper.section?.startsWith('reading_text_')) {
    return <ReadingTextRenderer passage={passage} questions={questions} answers={answers} onAnswer={onAnswer} />
  }
  if (paper.section === 'cloze') {
    return <ClozeRenderer passage={passage} questions={questions} answers={answers} onAnswer={onAnswer} />
  }
  if (paper.section === 'new_question') {
    return (
      <NewQuestionRenderer
        candidates={paper.parsedData?.candidates || {}}
        questions={questions}
        answers={answers}
        onAnswer={onAnswer}
      />
    )
  }
  if (paper.section === 'translation' || paper.section === 'writing') {
    return (
      <ReadOnlySection
        passage={passage}
        referenceText={paper.parsedData?.referenceText || null}
        kind={paper.section}
      />
    )
  }
  return <p className="text-red-600">未知 section: {paper.section}</p>
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: QuestionTypeRouter dispatches by paper.section"
```

---

### Task 11: 改造 ReaderShell 使用 QuestionTypeRouter + 答题状态管理

**Files:**
- Modify: `src/components/reader/ReaderShell.tsx`

- [ ] **Step 1: 重写 ReaderShell**

```typescript
'use client'

import { useEffect, useState } from 'react'
import { QuestionTypeRouter } from './QuestionTypeRouter'

interface Paper {
  id: string
  title: string
  section: string
  isInteractive: boolean
  parsedData: {
    passage?: string
    candidates?: Record<string, string>
    referenceText?: string
  } | null
}

interface Question {
  id: string
  questionNumber: number
  questionType: string
  stem: string
  options: Record<string, string> | null
  positionAnchor: { blankIndex: number } | null
  correctAnswer: unknown
}

export function ReaderShell({ paperId }: { paperId: string }) {
  const [paper, setPaper] = useState<Paper | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      fetch(`/api/papers/${paperId}`).then((r) => r.json()),
      fetch(`/api/papers/${paperId}/questions`).then((r) => r.json()),
    ])
      .then(([p, q]) => {
        setPaper(p.paper)
        setQuestions(q.questions || [])
        setAnswers({})  // 进入默认全新
        setSubmitted(false)
      })
      .finally(() => setLoading(false))
  }, [paperId])

  function handleAnswer(qid: string, letter: string) {
    if (submitted) return
    setAnswers((p) => ({ ...p, [qid]: letter }))
  }

  function handleSubmit() {
    if (!paper) return
    fetch('/api/attempts/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ paperId: paper.id, answers }),
    }).then(() => setSubmitted(true))
  }

  function handleClear() {
    setAnswers({})
    setSubmitted(false)
  }

  if (loading) return <div className="p-6">加载中…</div>
  if (!paper) return <div className="p-6">试卷未找到</div>

  return (
    <div className="max-w-3xl mx-auto p-6">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-semibold">{paper.title}</h1>
        {paper.isInteractive && (
          <div className="flex gap-2">
            <button onClick={handleClear} className="text-sm border px-3 py-1 rounded hover:bg-gray-50">
              清除当前答题
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitted}
              className="text-sm bg-black text-white px-3 py-1 rounded disabled:opacity-50"
            >
              {submitted ? '已交卷' : '交卷'}
            </button>
          </div>
        )}
      </header>
      <QuestionTypeRouter paper={paper} questions={questions} answers={answers} onAnswer={handleAnswer} />
      {submitted && (
        <ResultPanel questions={questions} answers={answers} />
      )}
    </div>
  )
}

function ResultPanel({ questions, answers }: {
  questions: Question[]
  answers: Record<string, string>
}) {
  let correct = 0
  let wrong = 0
  for (const q of questions) {
    const sel = answers[q.id]
    if (!sel) { wrong++; continue }
    if (sel === q.correctAnswer) correct++; else wrong++
  }
  return (
    <section className="mt-6 p-4 border rounded">
      <p className="font-semibold">本次结果</p>
      <p className="text-sm">对 {correct} / 错 {wrong} / 共 {questions.length}</p>
    </section>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: ReaderShell uses QuestionTypeRouter and handles answer state"
```

---

### Task 12: POST /api/attempts/submit 写入 attempt_sessions + attempts

**Files:**
- Create: `src/app/api/attempts/submit/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { attemptSessions, attempts, questions, papers, checkins } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'
import { examSetKey, type ExamType } from '@/lib/exam-set'

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })

  const body = await req.json() as { paperId: string; answers: Record<string, string> }
  const paper = (await db.select().from(papers).where(eq(papers.id, body.paperId)).limit(1))[0]
  if (!paper || !paper.year || !paper.examType) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  const qs = await db.select().from(questions).where(eq(questions.paperId, body.paperId))

  let correct = 0
  let wrong = 0
  const detail: { questionId: string; selected: string | null; isCorrect: boolean }[] = []
  for (const q of qs) {
    const sel = body.answers[q.id] || null
    const right = sel !== null && JSON.stringify(q.correctAnswer) === JSON.stringify(sel)
    if (right) correct++; else wrong++
    detail.push({ questionId: q.id, selected: sel, isCorrect: right })
  }

  const session = (await db.insert(attemptSessions).values({
    userId: user.id,
    paperId: body.paperId,
    examSetKey: examSetKey(paper.year, paper.examType as ExamType),
    status: 'submitted',
    submittedAt: new Date(),
    totalQuestions: qs.length,
    correctCount: correct,
    wrongCount: wrong,
  }).returning())[0]

  if (detail.length) {
    await db.insert(attempts).values(
      detail.map((d) => ({
        sessionId: session.id,
        userId: user.id,
        paperId: body.paperId,
        questionId: d.questionId,
        selectedAnswer: d.selected,
        isCorrect: d.isCorrect,
      })),
    )
  }

  // 更新今日打卡聚合
  const today = new Date()
  const todayStr = today.toISOString().slice(0, 10)
  const isReading = paper.section?.startsWith('reading_text_')
  const isFullPaper = false  // V1 没有"整套提交"概念
  await db.execute(sql`
    INSERT INTO checkins (user_id, date, completed_articles, completed_papers, trigger_paper_id)
    VALUES (${user.id}, ${todayStr}, ${isReading ? 1 : 0}, ${isFullPaper ? 1 : 0}, ${body.paperId})
    ON CONFLICT (user_id, date) DO UPDATE SET
      completed_articles = checkins.completed_articles + ${isReading ? 1 : 0},
      completed_papers = checkins.completed_papers + ${isFullPaper ? 1 : 0}
  `)

  return NextResponse.json({ ok: true, sessionId: session.id, correct, wrong, total: qs.length })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: POST /api/attempts/submit writes session + question attempts + checkin"
```

---

### Task 13: 端到端验证多题型 reader

**Files:**
- 无

- [ ] **Step 1: 启动 dev 并验证**

Run: `npm run dev`
1. 登录后进入 `/`
2. 点 2024 英语一 → Text 1
3. 看到 5 道阅读题（来自 Task 5 种子）
4. 答题、交卷、看到对错统计

按 Ctrl+C 停止。

- [ ] **Step 2: 提交**

```bash
git commit --allow-empty -m "chore: verify multi-question-type reader e2e"
```

---

## Phase 2: 文件上传与 R2 接入

### Task 13.5: Codex 自动创建 R2 bucket

**前置条件**（人工准备）：

1. Cloudflare Dashboard → My Profile → API Tokens → Create Token → Custom Token
   - 权限：**Account → Workers R2 Storage → Edit**
   - 拿到 token 写入 `.env.local` 的 `CLOUDFLARE_API_TOKEN`
2. Cloudflare Dashboard 右侧栏复制 **Account ID** 写入 `.env.local` 的 `CLOUDFLARE_ACCOUNT_ID`
3. Cloudflare Dashboard → R2 → Manage API Tokens → Create API Token
   - 权限：**Object Read & Write**
   - 创建后把 **Access Key ID** 和 **Secret Access Key** 写入 `.env.local` 的 `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY`
   - （这一步只能 Dashboard 手动做，Cloudflare API 不开放永久凭证创建）

**Files:**
- Create: `scripts/setup-r2-bucket.mjs`

- [ ] **Step 1: 创建 R2 bucket 初始化脚本**

```javascript
// scripts/setup-r2-bucket.mjs
import 'dotenv/config'

const BUCKET_NAME = process.env.R2_BUCKET || 'exam-reader-uploads'
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
const apiToken = process.env.CLOUDFLARE_API_TOKEN

if (!accountId || !apiToken) {
  console.error('Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN')
  process.exit(1)
}

async function main() {
  // 1. 列出已有 buckets，看是否已存在
  const listResp = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets`,
    { headers: { Authorization: `Bearer ${apiToken}` } },
  )
  const listData = await listResp.json()
  if (!listData.success) {
    console.error('List buckets failed:', listData.errors)
    process.exit(1)
  }
  const exists = (listData.result?.buckets || []).some((b) => b.name === BUCKET_NAME)
  if (exists) {
    console.log(`✓ Bucket "${BUCKET_NAME}" already exists, skip create`)
    return
  }

  // 2. 创建 bucket（location enam = North America 东部；中国用户也能用，因为 R2 全球加速）
  const createResp = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        Authorization: `Bearer ${apiToken}`,
      },
      body: JSON.stringify({ name: BUCKET_NAME, locationHint: 'apac' }),
    },
  )
  const createData = await createResp.json()
  if (!createData.success) {
    console.error('Create bucket failed:', createData.errors)
    process.exit(1)
  }
  console.log(`✓ Created R2 bucket: ${BUCKET_NAME}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
```

- [ ] **Step 2: 在 package.json 加 script**

打开 `package.json`，在 `"scripts"` 加：

```json
"r2:setup": "node scripts/setup-r2-bucket.mjs"
```

- [ ] **Step 3: 运行**

Run: `npm run r2:setup`
Expected: 控制台 `✓ Created R2 bucket: exam-reader-uploads`（或 `already exists, skip create`）

- [ ] **Step 4: 验证**

打开 Cloudflare Dashboard → R2，应看到 `exam-reader-uploads` bucket 出现在列表。

- [ ] **Step 5: 提交**

```bash
git add scripts/setup-r2-bucket.mjs package.json
git commit -m "feat: add scripts/setup-r2-bucket.mjs for automated R2 provisioning"
```

---

### Task 14: Cloudflare R2 客户端封装（S3 兼容 API）

**Files:**
- Create: `src/lib/r2.ts`
- Modify: `package.json`（加 `@aws-sdk/client-s3` 与 `@aws-sdk/s3-request-presigner`）

- [ ] **Step 1: 安装 AWS S3 SDK（R2 用 S3 兼容 API，所以用 AWS SDK 调）**

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

- [ ] **Step 2: 创建 r2.ts**

```typescript
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

let client: S3Client | null = null

function getClient(): S3Client {
  if (client) return client
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error('R2 credentials missing')
  }
  client = new S3Client({
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  })
  return client
}

function getBucket(): string {
  const b = process.env.R2_BUCKET
  if (!b) throw new Error('R2_BUCKET missing')
  return b
}

export async function uploadBuffer(key: string, buf: Buffer, contentType: string): Promise<string> {
  const c = getClient()
  await c.send(new PutObjectCommand({
    Bucket: getBucket(),
    Key: key,
    Body: buf,
    ContentType: contentType,
  }))
  // 返回签名 URL（24h 有效）
  return getSignedUrl(c, new GetObjectCommand({ Bucket: getBucket(), Key: key }), { expiresIn: 24 * 60 * 60 })
}

export async function downloadToBuffer(key: string): Promise<Buffer> {
  const c = getClient()
  const resp = await c.send(new GetObjectCommand({ Bucket: getBucket(), Key: key }))
  const stream = resp.Body as NodeJS.ReadableStream
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(chunk as Buffer)
  return Buffer.concat(chunks)
}

export async function deleteObject(key: string): Promise<void> {
  await getClient().send(new DeleteObjectCommand({ Bucket: getBucket(), Key: key }))
}

export function objectKey(userId: string, ext: string): string {
  const ts = Date.now()
  const rand = Math.random().toString(36).slice(2, 8)
  return `papers/${userId}/${ts}-${rand}${ext}`
}
```

- [ ] **Step 3: 更新 .env.example**

追加：

```text
# Cloudflare R2 (S3 compatible) - 应用运行时使用
R2_ACCOUNT_ID="<cloudflare account id>"
R2_ACCESS_KEY_ID="<r2 access key id, from Dashboard → R2 → Manage API Tokens>"
R2_SECRET_ACCESS_KEY="<r2 secret access key, from same page>"
R2_BUCKET="exam-reader-uploads"

# Cloudflare API - 仅用于 scripts/setup-r2-bucket.mjs 自动建 bucket
CLOUDFLARE_ACCOUNT_ID="<cloudflare account id>"
CLOUDFLARE_API_TOKEN="<api token with Workers R2 Storage Write permission>"
```

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: add Cloudflare R2 client wrapper (S3 compatible)"
```

---

### Task 15: 上传配额工具

**Files:**
- Create: `src/lib/quota.ts`

- [ ] **Step 1: 创建配额校验**

```typescript
import { db } from '@/db/client'
import { uploadQuotaLog, memberships } from '@/db/schema'
import { and, eq } from 'drizzle-orm'
import { sql } from 'drizzle-orm'

export const FREE_MONTHLY_UPLOAD_QUOTA = 5

export async function getUploadQuota(userId: string): Promise<{ used: number; limit: number; isMember: boolean }> {
  const month = new Date().toISOString().slice(0, 7)
  const usedRow = (await db.execute(
    sql`SELECT COUNT(*)::int AS c FROM upload_quota_log WHERE user_id = ${userId} AND month = ${month}`,
  )).rows[0] as { c: number }
  const mem = (await db.select().from(memberships).where(eq(memberships.userId, userId)).limit(1))[0]
  const isMember = !!mem && mem.tier !== 'free' && mem.expiresAt && mem.expiresAt > new Date()
  return {
    used: usedRow.c,
    limit: isMember ? Infinity : FREE_MONTHLY_UPLOAD_QUOTA,
    isMember: !!isMember,
  }
}

export async function recordUpload(userId: string, paperId: string) {
  const month = new Date().toISOString().slice(0, 7)
  await db.insert(uploadQuotaLog).values({ userId, paperId, month })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add upload quota helpers (5/month for free)"
```

---

### Task 16: POST /api/upload

**Files:**
- Create: `src/app/api/upload/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { getSessionUser } from '@/lib/session'
import { getUploadQuota, recordUpload } from '@/lib/quota'
import { uploadBuffer, objectKey } from '@/lib/r2'
import { enqueueParse } from '@/lib/job-queue'

const MAX_SIZE = 30 * 1024 * 1024  // 30MB
const ALLOWED = new Map<string, string>([
  ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.docx'],
  ['application/msword', '.doc'],
  ['application/pdf', '.pdf'],
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
])

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })

  const quota = await getUploadQuota(user.id)
  if (quota.used >= quota.limit) {
    return NextResponse.json({ error: 'quota_exceeded', used: quota.used, limit: quota.limit }, { status: 403 })
  }

  const form = await req.formData()
  const file = form.get('file')
  if (!(file instanceof File)) return NextResponse.json({ error: 'file_required' }, { status: 400 })
  if (file.size > MAX_SIZE) return NextResponse.json({ error: 'file_too_large' }, { status: 413 })
  const ext = ALLOWED.get(file.type)
  if (!ext) return NextResponse.json({ error: 'unsupported_type', type: file.type }, { status: 415 })

  const buf = Buffer.from(await file.arrayBuffer())
  const key = objectKey(user.id, ext)
  const signedUrl = await uploadBuffer(key, buf, file.type)

  const paper = (await db.insert(papers).values({
    ownerUserId: user.id,
    source: 'user_upload',
    title: file.name.replace(/\.[^.]+$/, ''),
    originalFileUrl: key,           // 存 R2 key，签名 URL 临时
    parseStatus: 'pending',
    isInteractive: true,
  }).returning())[0]

  await recordUpload(user.id, paper.id)
  enqueueParse(paper.id)

  return NextResponse.json({ paperId: paper.id, downloadUrl: signedUrl })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: POST /api/upload accepts file, stores in R2, enqueues parse"
```

---

### Task 17: 进程内任务队列

**Files:**
- Create: `src/lib/job-queue.ts`

- [ ] **Step 1: 创建简易队列**

```typescript
import { parsePaper } from './parser'

interface Job {
  paperId: string
  attempts: number
}

const queue: Job[] = []
let running = false

export function enqueueParse(paperId: string) {
  queue.push({ paperId, attempts: 0 })
  if (!running) {
    void runner()
  }
}

async function runner() {
  running = true
  while (queue.length) {
    const job = queue.shift()!
    try {
      await parsePaper(job.paperId)
    } catch (err) {
      console.error('[parser] failed', job.paperId, err)
      if (job.attempts < 2) {
        queue.push({ ...job, attempts: job.attempts + 1 })
      }
    }
  }
  running = false
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: in-process job queue with retry (V1)"
```

---

## Phase 3: 解析器

### Task 18: 文本提取（docx / pdf 文本层）

**Files:**
- Create: `src/lib/parser/extract-text.ts`
- Modify: `package.json`

- [ ] **Step 1: 安装库**

```bash
npm install mammoth pdf-parse
npm install -D @types/pdf-parse
```

- [ ] **Step 2: 创建 extract-text.ts**

```typescript
import mammoth from 'mammoth'
import pdfParse from 'pdf-parse'
import { downloadToBuffer } from '@/lib/r2'
import { ocrImage } from '@/lib/ocr'

export interface ExtractResult {
  text: string
  method: 'docx' | 'pdf_text' | 'pdf_ocr' | 'image_ocr'
}

export async function extractTextFromOssKey(key: string): Promise<ExtractResult> {
  const buf = await downloadToBuffer(key)
  const lower = key.toLowerCase()

  if (lower.endsWith('.docx') || lower.endsWith('.doc')) {
    const r = await mammoth.extractRawText({ buffer: buf })
    return { text: r.value, method: 'docx' }
  }

  if (lower.endsWith('.pdf')) {
    const r = await pdfParse(buf)
    if (r.text.trim().length > 50) {
      return { text: r.text, method: 'pdf_text' }
    }
    // 没文本层：转图片 + OCR
    return { text: await ocrImage(buf, 'application/pdf'), method: 'pdf_ocr' }
  }

  if (lower.endsWith('.jpg') || lower.endsWith('.png')) {
    return { text: await ocrImage(buf, lower.endsWith('.png') ? 'image/png' : 'image/jpeg'), method: 'image_ocr' }
  }

  throw new Error(`Unsupported file: ${key}`)
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: text extraction for docx, pdf-text, pdf-ocr, image-ocr"
```

---

### Task 19: 百度 OCR 封装

**Files:**
- Create: `src/lib/ocr.ts`

- [ ] **Step 1: 创建 ocr.ts（用 RESTful API，不需额外 SDK）**

```typescript
let cachedToken: { token: string; expiresAt: number } | null = null

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.token
  const { BAIDU_OCR_API_KEY, BAIDU_OCR_SECRET_KEY } = process.env
  if (!BAIDU_OCR_API_KEY || !BAIDU_OCR_SECRET_KEY) throw new Error('Baidu OCR creds missing')
  const url = `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${BAIDU_OCR_API_KEY}&client_secret=${BAIDU_OCR_SECRET_KEY}`
  const r = await fetch(url, { method: 'POST' })
  const j = await r.json() as { access_token: string; expires_in: number }
  cachedToken = { token: j.access_token, expiresAt: Date.now() + j.expires_in * 1000 }
  return j.access_token
}

export async function ocrImage(buf: Buffer, mimeType: string): Promise<string> {
  const token = await getAccessToken()
  // 通用文字识别（高精度版）
  const url = `https://aip.baidubce.com/rest/2.0/ocr/v1/accurate_basic?access_token=${token}`
  const body = new URLSearchParams({ image: buf.toString('base64') })
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  })
  const j = await r.json() as { words_result?: { words: string }[] }
  if (!j.words_result) throw new Error('OCR returned no words')
  return j.words_result.map((w) => w.words).join('\n')
}
```

- [ ] **Step 2: 更新 .env.example**

```text
# 百度 OCR
BAIDU_OCR_API_KEY="<api key>"
BAIDU_OCR_SECRET_KEY="<secret key>"
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: Baidu OCR wrapper with token caching"
```

---

### Task 20: 正则解析规则

**Files:**
- Create: `src/lib/parser/regex-rules.ts`
- Create: `src/lib/parser/types.ts`

- [ ] **Step 1: 创建 types.ts**

```typescript
export interface ParsedQuestion {
  number: number
  stem: string
  options: Record<string, string>
}

export interface ParsedPaper {
  passage: string
  questions: ParsedQuestion[]
  confidence: number   // 0-1
}
```

- [ ] **Step 2: 创建 regex-rules.ts**

```typescript
import type { ParsedPaper, ParsedQuestion } from './types'

const QUESTION_NUM_RE = /^\s*(\d+)\s*[\.、)]/
const OPTION_RE = /^\s*([A-D])\s*[\.、)]/

export function parseWithRegex(rawText: string): ParsedPaper {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)

  const passageLines: string[] = []
  const questions: ParsedQuestion[] = []
  let currentQ: ParsedQuestion | null = null
  let foundFirstQuestion = false

  for (const line of lines) {
    const qm = line.match(QUESTION_NUM_RE)
    const om = line.match(OPTION_RE)

    if (qm) {
      foundFirstQuestion = true
      if (currentQ) questions.push(currentQ)
      currentQ = {
        number: Number(qm[1]),
        stem: line.replace(QUESTION_NUM_RE, '').trim(),
        options: {},
      }
      continue
    }

    if (om && currentQ) {
      const letter = om[1]
      currentQ.options[letter] = line.replace(OPTION_RE, '').trim()
      continue
    }

    if (!foundFirstQuestion) {
      passageLines.push(line)
    } else if (currentQ) {
      // 续接到上一行的题干（若选项还没出现）
      if (Object.keys(currentQ.options).length === 0) {
        currentQ.stem += ' ' + line
      } else {
        // 续接到最近一个选项
        const lastLetter = Object.keys(currentQ.options).pop()!
        currentQ.options[lastLetter] += ' ' + line
      }
    }
  }
  if (currentQ) questions.push(currentQ)

  // 简易置信度：每题应有 4 个选项
  const fullOptions = questions.filter((q) => Object.keys(q.options).length === 4)
  const confidence = questions.length === 0 ? 0 : fullOptions.length / questions.length

  return {
    passage: passageLines.join('\n'),
    questions,
    confidence,
  }
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: regex parser for question number + ABCD options"
```

---

### Task 21: 解析入口 + 写回数据库

**Files:**
- Create: `src/lib/parser/index.ts`

- [ ] **Step 1: 创建解析入口**

```typescript
import { db } from '@/db/client'
import { papers, questions } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { extractTextFromOssKey } from './extract-text'
import { parseWithRegex } from './regex-rules'

export async function parsePaper(paperId: string): Promise<void> {
  const paper = (await db.select().from(papers).where(eq(papers.id, paperId)).limit(1))[0]
  if (!paper || !paper.originalFileUrl) return

  await db.update(papers).set({ parseStatus: 'parsing', updatedAt: new Date() }).where(eq(papers.id, paperId))

  try {
    const { text, method } = await extractTextFromOssKey(paper.originalFileUrl)
    const parsed = parseWithRegex(text)

    await db.update(papers).set({
      parsedData: { passage: parsed.passage, confidence: parsed.confidence },
      parseStatus: 'ready',
      parseMethod: method === 'docx' || method === 'pdf_text' ? 'rule' : 'ocr_rule',
      updatedAt: new Date(),
    }).where(eq(papers.id, paperId))

    // 清空旧 questions 后插入新
    await db.delete(questions).where(eq(questions.paperId, paperId))
    if (parsed.questions.length) {
      await db.insert(questions).values(
        parsed.questions.map((q) => ({
          paperId,
          questionNumber: q.number,
          questionType: 'single_choice' as const,
          stem: q.stem,
          options: q.options,
          correctAnswer: null,        // 用户上传暂无答案
        })),
      )
    }
  } catch (err) {
    await db.update(papers).set({
      parseStatus: 'failed',
      parsedData: { error: err instanceof Error ? err.message : 'unknown' },
      updatedAt: new Date(),
    }).where(eq(papers.id, paperId))
    throw err
  }
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: parser pipeline writes parsed_data + questions back to DB"
```

---

### Task 22: GET /api/parse/[paperId]/status

**Files:**
- Create: `src/app/api/parse/[paperId]/status/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ paperId: string }> },
) {
  const { paperId } = await params
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const row = (await db.select().from(papers).where(eq(papers.id, paperId)).limit(1))[0]
  if (!row || row.ownerUserId !== user.id) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  return NextResponse.json({
    status: row.parseStatus,
    confidence: (row.parsedData as { confidence?: number } | null)?.confidence ?? null,
    method: row.parseMethod,
  })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: GET /api/parse/[paperId]/status"
```

---

## Phase 4: 上传 UI

### Task 23: FileDropzone 组件

**Files:**
- Create: `src/components/upload/FileDropzone.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { useRef, useState } from 'react'

interface Props {
  onUploadSuccess: (paperId: string) => void
  onError: (msg: string) => void
}

export function FileDropzone({ onUploadSuccess, onError }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  async function handleFile(file: File) {
    setBusy(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const r = await fetch('/api/upload', { method: 'POST', body: form })
      if (!r.ok) {
        const data = await r.json()
        onError(data.error || 'upload_failed')
        return
      }
      const data = await r.json()
      onUploadSuccess(data.paperId)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:bg-gray-50"
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        const f = e.dataTransfer.files[0]
        if (f) handleFile(f)
      }}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".docx,.doc,.pdf,.jpg,.jpeg,.png"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) handleFile(f)
        }}
      />
      {busy ? <p>上传中…</p> : (
        <>
          <p className="text-base font-medium">点击或拖放文件</p>
          <p className="text-xs text-gray-500 mt-2">支持 Word、PDF、图片，单文件 ≤30MB</p>
        </>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: FileDropzone with drag-drop + click upload"
```

---

### Task 24: ParseStatusCard 组件

**Files:**
- Create: `src/components/upload/ParseStatusCard.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { useEffect, useState } from 'react'

interface Props {
  paperId: string
  onReady: () => void
}

export function ParseStatusCard({ paperId, onReady }: Props) {
  const [status, setStatus] = useState<string>('pending')
  const [confidence, setConfidence] = useState<number | null>(null)

  useEffect(() => {
    const t = setInterval(async () => {
      const r = await fetch(`/api/parse/${paperId}/status`)
      const data = await r.json()
      setStatus(data.status)
      setConfidence(data.confidence)
      if (data.status === 'ready' || data.status === 'failed') {
        clearInterval(t)
        if (data.status === 'ready') onReady()
      }
    }, 2000)
    return () => clearInterval(t)
  }, [paperId, onReady])

  return (
    <div className="border rounded p-4">
      <p className="font-medium">解析状态：{status}</p>
      {confidence !== null && (
        <p className="text-sm text-gray-500">置信度：{(confidence * 100).toFixed(0)}%</p>
      )}
      {status === 'parsing' && <p className="text-sm text-gray-500 mt-2">正在识别题目…</p>}
      {status === 'failed' && <p className="text-sm text-red-600 mt-2">解析失败，可重新上传</p>}
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: ParseStatusCard polls /status every 2s"
```

---

### Task 25: 上传页面

**Files:**
- Create: `src/app/(app)/upload/page.tsx`

- [ ] **Step 1: 创建页面**

```typescript
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { FileDropzone } from '@/components/upload/FileDropzone'
import { ParseStatusCard } from '@/components/upload/ParseStatusCard'

export default function UploadPage() {
  const router = useRouter()
  const [paperId, setPaperId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-6">上传试卷</h1>
      {!paperId && (
        <FileDropzone
          onUploadSuccess={(id) => setPaperId(id)}
          onError={(msg) => setError(msg)}
        />
      )}
      {error && <p className="text-red-600 mt-3">{error === 'quota_exceeded' ? '本月配额已用完，升级会员可不限' : error}</p>}
      {paperId && (
        <ParseStatusCard
          paperId={paperId}
          onReady={() => router.push(`/library?highlight=${paperId}`)}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: /upload page composes Dropzone + StatusCard"
```

---

### Task 26: 个人试卷库页 + GET /api/papers/mine

**Files:**
- Create: `src/app/api/papers/mine/route.ts`
- Create: `src/app/(app)/library/page.tsx`

- [ ] **Step 1: 创建 API**

```typescript
// src/app/api/papers/mine/route.ts
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const list = await db
    .select()
    .from(papers)
    .where(and(eq(papers.ownerUserId, user.id), eq(papers.source, 'user_upload')))
    .orderBy(desc(papers.createdAt))
  return NextResponse.json({ papers: list })
}
```

- [ ] **Step 2: 创建库页面**

```typescript
// src/app/(app)/library/page.tsx
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Paper {
  id: string
  title: string
  parseStatus: string
  createdAt: string
}

export default function LibraryPage() {
  const [list, setList] = useState<Paper[]>([])

  useEffect(() => {
    fetch('/api/papers/mine').then((r) => r.json()).then((d) => setList(d.papers || []))
  }, [])

  return (
    <div className="max-w-3xl mx-auto p-6">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">我的试卷</h1>
        <Link href="/upload" className="bg-black text-white px-3 py-1 rounded">+ 上传</Link>
      </header>
      <ul className="space-y-2">
        {list.map((p) => (
          <li key={p.id} className="border rounded p-3 flex justify-between items-center">
            <div>
              <p className="font-medium">{p.title}</p>
              <p className="text-xs text-gray-500">{new Date(p.createdAt).toLocaleString()}</p>
            </div>
            <span className="text-xs">{p.parseStatus}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: /library page with GET /api/papers/mine"
```

---

### Task 27: 手动编辑 ParseEditor + PATCH /api/papers/[id]/edit

**Files:**
- Create: `src/app/api/papers/[id]/edit/route.ts`
- Create: `src/components/upload/ParseEditor.tsx`

- [ ] **Step 1: 创建 API**

```typescript
// src/app/api/papers/[id]/edit/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { papers, questions } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const { id } = await params
  const paper = (await db.select().from(papers).where(eq(papers.id, id)).limit(1))[0]
  if (!paper || paper.ownerUserId !== user.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 })

  const body = await req.json() as {
    passage?: string
    questions?: { number: number; stem: string; options: Record<string, string>; correctAnswer?: string }[]
  }

  if (body.passage !== undefined) {
    await db.update(papers).set({
      parsedData: { ...(paper.parsedData as object || {}), passage: body.passage },
      updatedAt: new Date(),
    }).where(eq(papers.id, id))
  }

  if (body.questions) {
    await db.delete(questions).where(eq(questions.paperId, id))
    if (body.questions.length) {
      await db.insert(questions).values(
        body.questions.map((q) => ({
          paperId: id,
          questionNumber: q.number,
          questionType: 'single_choice' as const,
          stem: q.stem,
          options: q.options,
          correctAnswer: q.correctAnswer ?? null,
        })),
      )
    }
  }

  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 2: 创建 ParseEditor 组件**

```typescript
// src/components/upload/ParseEditor.tsx
'use client'

import { useEffect, useState } from 'react'

interface Q {
  number: number
  stem: string
  options: Record<string, string>
  correctAnswer?: string
}

export function ParseEditor({ paperId }: { paperId: string }) {
  const [passage, setPassage] = useState('')
  const [qs, setQs] = useState<Q[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch(`/api/papers/${paperId}`).then((r) => r.json()),
      fetch(`/api/papers/${paperId}/questions`).then((r) => r.json()),
    ]).then(([p, q]) => {
      setPassage((p.paper.parsedData?.passage as string) || '')
      setQs(
        (q.questions || []).map((x: { questionNumber: number; stem: string; options: Record<string, string>; correctAnswer?: string }) => ({
          number: x.questionNumber,
          stem: x.stem,
          options: x.options || {},
          correctAnswer: x.correctAnswer ?? undefined,
        })),
      )
    })
  }, [paperId])

  async function save() {
    setSaving(true)
    await fetch(`/api/papers/${paperId}/edit`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ passage, questions: qs }),
    })
    setSaving(false)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <section>
        <h2 className="font-semibold mb-2">原文</h2>
        <textarea
          value={passage}
          onChange={(e) => setPassage(e.target.value)}
          rows={20}
          className="w-full border rounded p-2 text-sm font-mono"
        />
      </section>
      <section>
        <h2 className="font-semibold mb-2">题目（{qs.length}）</h2>
        <div className="space-y-4 max-h-[600px] overflow-auto">
          {qs.map((q, i) => (
            <div key={i} className="border rounded p-3 text-sm">
              <p className="font-medium">Q{q.number}</p>
              <input
                value={q.stem}
                onChange={(e) => {
                  const copy = [...qs]
                  copy[i].stem = e.target.value
                  setQs(copy)
                }}
                className="w-full border-b mb-2"
              />
              {['A', 'B', 'C', 'D'].map((letter) => (
                <div key={letter} className="flex gap-2 items-center mb-1">
                  <span className="w-6">{letter}</span>
                  <input
                    value={q.options[letter] || ''}
                    onChange={(e) => {
                      const copy = [...qs]
                      copy[i].options = { ...copy[i].options, [letter]: e.target.value }
                      setQs(copy)
                    }}
                    className="flex-1 border-b"
                  />
                </div>
              ))}
              <p className="text-xs mt-1">
                正确答案：
                <select
                  value={q.correctAnswer || ''}
                  onChange={(e) => {
                    const copy = [...qs]
                    copy[i].correctAnswer = e.target.value
                    setQs(copy)
                  }}
                  className="border ml-1"
                >
                  <option value="">--</option>
                  {['A', 'B', 'C', 'D'].map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </p>
            </div>
          ))}
        </div>
        <button onClick={save} disabled={saving} className="mt-3 bg-black text-white px-3 py-1 rounded">
          {saving ? '保存中…' : '保存'}
        </button>
      </section>
    </div>
  )
}
```

- [ ] **Step 3: 把编辑器接进 /upload 流程**

修改 `src/app/(app)/upload/page.tsx` 的 `onReady` 行为：

```typescript
{paperId && (
  <>
    <ParseStatusCard paperId={paperId} onReady={() => setEditing(true)} />
    {editing && <ParseEditor paperId={paperId} />}
  </>
)}
```

（也需在 useState 加 `const [editing, setEditing] = useState(false)`，并在 import 中加入 ParseEditor）

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: ParseEditor with passage + questions editing"
```

---

## Phase 5: 近 10 年真题导入

### Task 28: 真题录入工具脚本骨架

**Files:**
- Create: `scripts/import-official-papers/README.md`
- Create: `scripts/import-official-papers/import.mjs`
- Create: `scripts/import-official-papers/data/template.json`

- [ ] **Step 1: 创建模板 JSON**

```json
{
  "year": 2024,
  "examType": "english_1",
  "publishedAt": "2024-12-22",
  "sections": {
    "reading_text_1": {
      "passage": "...",
      "questions": [
        {
          "number": 1,
          "stem": "...",
          "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
          "correctAnswer": "A"
        }
      ]
    },
    "reading_text_2": { "passage": "...", "questions": [] },
    "reading_text_3": { "passage": "...", "questions": [] },
    "reading_text_4": { "passage": "...", "questions": [] },
    "cloze": {
      "passage": "Text with [[1]] blanks [[2]] ...",
      "questions": [
        {
          "number": 1,
          "stem": "blank 1",
          "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
          "correctAnswer": "B",
          "positionAnchor": { "blankIndex": 1 }
        }
      ]
    },
    "new_question": {
      "passage": "...",
      "candidates": { "A": "...", "B": "...", "C": "...", "D": "...", "E": "...", "F": "...", "G": "..." },
      "questions": [
        { "number": 1, "stem": "blank context...", "options": {}, "correctAnswer": "C" }
      ]
    },
    "translation": { "passage": "...", "referenceText": "..." },
    "writing": { "passage": "...", "referenceText": "..." }
  }
}
```

- [ ] **Step 2: 创建 README**

```markdown
# 官方真题录入

按 `data/template.json` 的结构为每个年份准备一个文件，例如：

- `data/2024-english_1.json`
- `data/2024-english_2.json`
- `data/2023-english_1.json`
- ...

10 年 × 2 科 = 20 个 JSON 文件。
然后运行：

```bash
node scripts/import-official-papers/import.mjs
```

会清空 `papers WHERE source='official'` 并按 JSON 重新插入。
```

- [ ] **Step 3: 创建导入脚本**

```javascript
// scripts/import-official-papers/import.mjs
import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import pg from 'pg'

const { Pool } = pg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const DATA_DIR = path.join(import.meta.dirname, 'data')

const INTERACTIVE = new Set(['reading_text_1', 'reading_text_2', 'reading_text_3', 'reading_text_4', 'cloze', 'new_question'])

async function importFile(fp) {
  const j = JSON.parse(fs.readFileSync(fp, 'utf8'))
  const { year, examType, publishedAt, sections } = j

  for (const [section, content] of Object.entries(sections)) {
    const isInteractive = INTERACTIVE.has(section)
    const parsedData = {}
    if (content.passage) parsedData.passage = content.passage
    if (content.candidates) parsedData.candidates = content.candidates
    if (content.referenceText) parsedData.referenceText = content.referenceText

    const paper = (await pool.query(
      `INSERT INTO papers (source, title, year, exam_type, section, parsed_data, parse_status, parse_method, is_interactive, published_at)
       VALUES ('official', $1, $2, $3, $4, $5, 'ready', 'manual_seed', $6, $7)
       RETURNING id`,
      [
        `${year} ${examType} ${section}`,
        year,
        examType,
        section,
        JSON.stringify(parsedData),
        isInteractive,
        new Date(publishedAt),
      ],
    )).rows[0]

    if (Array.isArray(content.questions)) {
      for (const q of content.questions) {
        await pool.query(
          `INSERT INTO questions (paper_id, question_number, question_type, stem, options, correct_answer, position_anchor)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            paper.id,
            q.number,
            section === 'cloze' ? 'cloze_blank' : section === 'new_question' ? 'seven_choose_five' : 'single_choice',
            q.stem,
            JSON.stringify(q.options || {}),
            JSON.stringify(q.correctAnswer ?? null),
            JSON.stringify(q.positionAnchor || null),
          ],
        )
      }
    }
  }
  console.log(`imported ${year} ${examType}`)
}

async function main() {
  await pool.query("DELETE FROM papers WHERE source='official'")
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json') && f !== 'template.json')
  for (const f of files.sort()) {
    await importFile(path.join(DATA_DIR, f))
  }
  await pool.end()
  console.log('done')
}

main().catch((e) => { console.error(e); process.exit(1) })
```

- [ ] **Step 4: 提交**

```bash
git add scripts/import-official-papers
git commit -m "feat: scaffold official papers import tool with template + script"
```

---

### Task 29: 录入完整 2024 英语一作为示范

**Files:**
- Create: `scripts/import-official-papers/data/2024-english_1.json`

- [ ] **Step 1: 准备 2024 英语一全部数据**

> 注：这一步**需要人工录入**真实考研真题数据。本步骤的目标是产出 `2024-english_1.json` 文件。可由产品同学或外包从教育部官方公开题源录入。文件结构严格按 `template.json`，包含 4 篇阅读（每篇 5 题）+ 完形（20 题）+ 新题型（5 题）+ 翻译（原文 + 译文）+ 写作（原题 + 范文）。

- [ ] **Step 2: 验证 JSON 合法性**

Run: `node -e "console.log(JSON.parse(require('fs').readFileSync('scripts/import-official-papers/data/2024-english_1.json', 'utf8')).year)"`
Expected: `2024`

- [ ] **Step 3: 运行导入**

Run: `node scripts/import-official-papers/import.mjs`
Expected: 控制台 `imported 2024 english_1` → `done`

- [ ] **Step 4: 提交**

```bash
git add scripts/import-official-papers/data/2024-english_1.json
git commit -m "feat: import 2024 english_1 official paper (full content)"
```

---

### Task 30: 录入其他 19 份真题

**Files:**
- Create: 19 个 JSON 文件

- [ ] **Step 1: 录入 2024 英语二**

参照 Task 29 流程产出 `data/2024-english_2.json`。

- [ ] **Step 2: 录入 2023-2015 英语一/二，共 18 份**

每份独立录入。建议每周 4 份的节奏并行进行。

- [ ] **Step 3: 全部导入后执行**

Run: `node scripts/import-official-papers/import.mjs`
Expected: 看到 20 行 `imported ...`

- [ ] **Step 4: 提交（分多次 commit，每份一次）**

```bash
git add scripts/import-official-papers/data/2024-english_2.json
git commit -m "feat: import 2024 english_2"
# ...
git add scripts/import-official-papers/data/2015-english_2.json
git commit -m "feat: import 2015 english_2"
```

---

## Phase 6: 收尾

### Task 31: 端到端验证

**Files:**
- 无

- [ ] **Step 1: 启动 dev 验证全部场景**

Run: `npm run dev`
1. 登录 → 首页 → 各年份各 section 都能进
2. 阅读 Text 1 → 看真实题目 → 答题 → 交卷 → 看对错
3. 完形填空 → 下拉选 → 交卷
4. 新题型 → 选 → 交卷
5. 翻译/写作 → 看原文 + 展开参考译文/范文
6. 上传 docx → 等解析 → 进 ParseEditor → 改→保存
7. 上传扫描件 PDF → OCR → 解析 → 编辑

按 Ctrl+C 停止。

- [ ] **Step 2: build + lint**

```bash
npm run lint
npm run build
```

Expected: 都通过。

- [ ] **Step 3: 提交**

```bash
git commit --allow-empty -m "chore: M2 end-to-end verification passed"
```

---

### Task 32: 合并到 main

- [ ] **Step 1: 合并**

```bash
git checkout main
git merge m2-question-types --no-ff -m "feat(m2): multi-question-type reader + file upload + 10 years of official papers"
git branch -d m2-question-types
```

---

## 验收 Checklist

- [ ] reader 用真实 papers/questions 数据，无 SAMPLE_DATA 依赖
- [ ] 阅读 / 完形 / 新题型 / 翻译 / 写作 5 类 section 都能正确渲染
- [ ] 交卷写入 attempt_sessions + attempts，并自动更新当日 checkin
- [ ] 用户能上传 docx/pdf/扫描件，配额校验生效（5/月）
- [ ] R2 文件存储正常，签名 URL 可下载原件
- [ ] 解析失败标记 failed 不堵后续上传
- [ ] ParseEditor 能改原文/题目/答案并保存
- [ ] 个人试卷库 /library 列出我的上传
- [ ] 近 10 年 20 份真题完整录入并能在首页看到
- [ ] `npm run build` 通过
