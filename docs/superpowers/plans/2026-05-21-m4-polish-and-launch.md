# M4 Polish + Launch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 按调研报告把阅读器视觉打磨到"克制阅读器"形态，实现生词本/错题本/答题记录的导出与同步冲突 UI，搭建营销首页，完成 ICP 备案 + HTTPS + 监控，把 V1 上线到生产域名。

**Architecture:** 大部分改动是前端样式 / 组件级（PostCSS + Tailwind v4 + 内置 CSS 变量）+ 几个新 API 用于导出和侧边栏历史。部署用阿里云 ECS（2C4G）+ PM2 守护 Next.js，HTTPS 用 Certbot/Let's Encrypt 或阿里云 SSL。监控用 Sentry（前端）+ pino + 阿里云 SLS（后端）。

**Tech Stack:** Tailwind v4 主题变量, html2pdf.js/jsPDF, Sentry SDK, pino logger, PM2, Nginx, Let's Encrypt

**前置**：M1-M3 已合并，所有功能已可用，正在私域测试。

---

## File Structure

```text
exam-reader-prototype/
├── src/
│   ├── app/
│   │   ├── (marketing)/
│   │   │   └── page.tsx                       (改造，营销首页)
│   │   ├── (app)/
│   │   │   ├── wordbook/page.tsx              (新，生词本)
│   │   │   ├── history/page.tsx               (新，答题历史)
│   │   │   └── reader/.../page.tsx            (改造，加侧边栏历史抽屉)
│   │   ├── api/
│   │   │   ├── wordbook/route.ts              (新，CRUD)
│   │   │   ├── wordbook/export/route.ts       (新，TXT/CSV 导出)
│   │   │   ├── history/route.ts               (新，分组历史)
│   │   │   └── history/[paperId]/route.ts     (新，单试卷套历史)
│   │   └── globals.css                        (改造，主题变量+克制风格)
│   │
│   ├── components/
│   │   ├── reader/
│   │   │   ├── HistoryDrawer.tsx              (新，右抽屉)
│   │   │   ├── CommandBar.tsx                 (改造，半透明浅色)
│   │   │   ├── BottomAnswerBar.tsx            (改造，悬浮托盘)
│   │   │   └── ReadingSurface.tsx             (改造，纸张感)
│   │   ├── wordbook/
│   │   │   ├── WordList.tsx                   (新)
│   │   │   └── ExportDialog.tsx               (新)
│   │   ├── history/
│   │   │   ├── ExamSetGroup.tsx               (新)
│   │   │   └── AttemptDetail.tsx              (新)
│   │   └── shared/
│   │       └── SyncConflictBanner.tsx         (新)
│   │
│   └── lib/
│       ├── export.ts                          (新，导出辅助)
│       └── logger.ts                          (新，pino)
│
├── deploy/
│   ├── README.md                              (新，部署说明)
│   ├── nginx.conf.example                     (新)
│   ├── ecosystem.config.js                    (新，PM2 配置)
│   └── setup-server.sh                        (新，初始化脚本)
│
└── public/
    ├── og.png                                 (新，OG 卡片)
    └── favicon.ico                            (新)
```

---

## Phase 1: 视觉打磨

### Task 1: 创建分支 + 主题变量

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: 创建分支**

```bash
git checkout -b m4-polish-launch
```

- [ ] **Step 2: 在 globals.css 顶部加 Tailwind v4 主题变量**

```css
@import "tailwindcss";

@theme {
  /* 纸张色 */
  --color-paper: #fdfaf3;
  --color-paper-edge: #f5efe1;
  --color-ink: #1f1f1f;
  --color-ink-muted: #6b6960;
  --color-ink-soft: #8a8780;
  --color-accent: #2563eb;

  /* 顶栏 */
  --cmd-h: 44px;
  --color-cmd-bg: rgba(255, 255, 255, 0.85);
  --color-cmd-border: rgba(0, 0, 0, 0.06);

  /* 字号 */
  --font-reader: ui-serif, "Source Serif", Georgia, "Times New Roman", serif;
  --font-ui: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}

body {
  background: var(--color-paper-edge);
  color: var(--color-ink);
  font-family: var(--font-ui);
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "style: introduce paper-toned theme variables in globals.css"
```

---

### Task 2: 改造 CommandBar 为半透明浅色

**Files:**
- Modify: `src/components/reader/CommandBar.tsx`

- [ ] **Step 1: 把根 div 改为半透明浅色 + 模糊**

打开 `src/components/reader/CommandBar.tsx`，找到最外层根元素（通常是带 `className="..."` 的 div），替换为：

```tsx
<div
  className="fixed top-0 inset-x-0 z-30 backdrop-blur supports-backdrop-blur:bg-white/85 border-b"
  style={{
    height: 'var(--cmd-h)',
    background: 'var(--color-cmd-bg)',
    borderColor: 'var(--color-cmd-border)',
  }}
>
  {/* 既有内容 */}
</div>
```

按钮文字改为 `text-ink-muted hover:text-ink`，去掉重色块。

- [ ] **Step 2: 验证**

Run: `npm run dev`
访问任意 reader 页，顶栏应是浅色半透明，能看到底下文字。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "style: CommandBar is semi-transparent light, low presence"
```

---

### Task 3: 改造 BottomAnswerBar 为悬浮托盘

**Files:**
- Modify: `src/components/reader/BottomAnswerBar.tsx`

- [ ] **Step 1: 替换根容器**

```tsx
<div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20">
  <div className="bg-white/90 backdrop-blur border border-black/5 shadow-md rounded-full px-4 py-2 flex items-center gap-2">
    {/* 题号按钮：低饱和、小尺寸 */}
    {questions.map((q) => (
      <button
        key={q.id}
        className={`w-6 h-6 rounded-full text-xs ${
          answers[q.id] ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-500'
        }`}
      >
        {q.questionNumber}
      </button>
    ))}
    <button
      onClick={onSubmit}
      className="ml-2 text-xs bg-gray-900 text-white px-3 py-1 rounded-full"
    >
      交卷
    </button>
  </div>
</div>
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "style: BottomAnswerBar becomes low-saturation floating tray"
```

---

### Task 4: 改造 ReadingSurface 为纸张感

**Files:**
- Modify: `src/components/reader/ReadingSurface.tsx`

- [ ] **Step 1: 在 ReadingSurface 根容器添加纸色背景 + 轻阴影**

```tsx
<div className="flex-1 overflow-y-auto" style={{ background: 'var(--color-paper-edge)' }}>
  <article
    className="mx-auto my-6 max-w-[720px] px-10 py-10 shadow-sm rounded-md"
    style={{ background: 'var(--color-paper)', fontFamily: 'var(--font-reader)' }}
  >
    {/* 既有正文 */}
  </article>
</div>
```

- [ ] **Step 2: 验证**

Run: `npm run dev`
试卷应像放在桌面上的纸张，纸色温和，阴影轻。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "style: ReadingSurface as soft paper with light shadow"
```

---

## Phase 2: 侧边栏历史抽屉

### Task 5: GET /api/history/[examSetKey]

**Files:**
- Create: `src/app/api/history/[examSetKey]/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { attemptSessions, papers, attempts, questions } from '@/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET(_req: Request, { params }: { params: Promise<{ examSetKey: string }> }) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const { examSetKey } = await params

  const sessions = await db
    .select()
    .from(attemptSessions)
    .where(and(eq(attemptSessions.userId, user.id), eq(attemptSessions.examSetKey, examSetKey), eq(attemptSessions.status, 'submitted')))
    .orderBy(desc(attemptSessions.submittedAt))

  // 拉每个 session 的 section + 对错聚合
  const detail = []
  for (const s of sessions) {
    const paper = (await db.select().from(papers).where(eq(papers.id, s.paperId)).limit(1))[0]
    detail.push({
      id: s.id,
      submittedAt: s.submittedAt,
      section: paper?.section ?? null,
      total: s.totalQuestions,
      correct: s.correctCount,
      wrong: s.wrongCount,
    })
  }

  // 按 submittedAt 时间窗口（5 分钟）合并为"套提交"
  const grouped: { ts: Date; sections: typeof detail }[] = []
  for (const d of detail) {
    const t = d.submittedAt!
    let bucket = grouped.find((g) => Math.abs(g.ts.getTime() - t.getTime()) < 5 * 60 * 1000)
    if (!bucket) { bucket = { ts: t, sections: [] }; grouped.push(bucket) }
    bucket.sections.push(d)
  }

  return NextResponse.json({ groups: grouped })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: GET /api/history/[examSetKey] grouped by 5min windows"
```

---

### Task 6: HistoryDrawer 组件

**Files:**
- Create: `src/components/reader/HistoryDrawer.tsx`

- [ ] **Step 1: 创建抽屉**

```typescript
'use client'

import { useEffect, useState } from 'react'

interface SectionAttempt {
  id: string
  submittedAt: string
  section: string | null
  total: number | null
  correct: number | null
  wrong: number | null
}

interface Group {
  ts: string
  sections: SectionAttempt[]
}

const sectionLabel = (s: string | null) => ({
  reading_text_1: 'Text 1',
  reading_text_2: 'Text 2',
  reading_text_3: 'Text 3',
  reading_text_4: 'Text 4',
  cloze: '完形',
  new_question: '新题型',
}[s || ''] || s)

const isReading = (s: string | null) => s?.startsWith('reading_text_')

export function HistoryDrawer({ examSetKey, open, onClose }: {
  examSetKey: string
  open: boolean
  onClose: () => void
}) {
  const [groups, setGroups] = useState<Group[]>([])

  useEffect(() => {
    if (!open) return
    fetch(`/api/history/${examSetKey}`).then((r) => r.json()).then((d) => setGroups(d.groups || []))
  }, [open, examSetKey])

  if (!open) return null

  return (
    <aside className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-40 overflow-y-auto p-4">
      <header className="flex justify-between items-center mb-4">
        <h3 className="font-semibold">历史记录</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-black">✕</button>
      </header>
      {!groups.length && <p className="text-sm text-gray-500">还没有提交记录</p>}
      <div className="space-y-4">
        {groups.map((g, gi) => {
          const readings = g.sections.filter((s) => isReading(s.section))
          const cloze = g.sections.find((s) => s.section === 'cloze')
          const nq = g.sections.find((s) => s.section === 'new_question')
          const totals = g.sections.reduce(
            (acc, s) => ({ correct: acc.correct + (s.correct ?? 0), wrong: acc.wrong + (s.wrong ?? 0), total: acc.total + (s.total ?? 0) }),
            { correct: 0, wrong: 0, total: 0 },
          )
          return (
            <div key={gi} className="border rounded p-3 text-sm">
              <p className="text-xs text-gray-500">{new Date(g.ts).toLocaleString('zh-CN')}</p>
              {readings.length > 0 && (
                <div className="mt-2">
                  <p className="font-medium">📖 阅读 错 {readings.reduce((a, r) => a + (r.wrong ?? 0), 0)} / 共 {readings.reduce((a, r) => a + (r.total ?? 0), 0)}</p>
                  <ul className="pl-4 mt-1 text-xs text-gray-600 space-y-0.5">
                    {readings.map((r) => (
                      <li key={r.id}>{sectionLabel(r.section)}  对 {r.correct ?? 0} / 错 {r.wrong ?? 0}</li>
                    ))}
                  </ul>
                </div>
              )}
              {cloze && <p className="mt-2 font-medium">✏️ 完形 错 {cloze.wrong ?? 0} / 共 {cloze.total ?? 0}</p>}
              {nq && <p className="mt-2 font-medium">🧩 新题型 错 {nq.wrong ?? 0} / 共 {nq.total ?? 0}</p>}
              <hr className="my-2" />
              <p className="font-semibold">总计 错 {totals.wrong} / 共 {totals.total}</p>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: 在 ReaderShell 添加历史图标 + 抽屉**

修改 `src/components/reader/ReaderShell.tsx` header 部分：

```tsx
import { HistoryDrawer } from './HistoryDrawer'

// 在组件内：
const [historyOpen, setHistoryOpen] = useState(false)

// 在 header 加按钮：
<button onClick={() => setHistoryOpen(true)} className="text-sm border px-3 py-1 rounded">
  📋 历史
</button>

// 在底部加抽屉（需要从 paper 提取 examSetKey）：
{paper && paper.section && paper.section !== 'translation' && paper.section !== 'writing' && (
  <HistoryDrawer
    examSetKey={`${(paper as { year?: number }).year}_${(paper as { examType?: string }).examType}`}
    open={historyOpen}
    onClose={() => setHistoryOpen(false)}
  />
)}
```

注意：需要把 paper 接口里加上 year/examType 字段，并在 /api/papers/[id] 返回中带上。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: HistoryDrawer with grouped exam-set submissions"
```

---

## Phase 3: 生词本

### Task 7: GET/DELETE /api/wordbook

**Files:**
- Create: `src/app/api/wordbook/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { wordbookEntries } from '@/db/schema'
import { and, eq, inArray, desc } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const list = await db
    .select()
    .from(wordbookEntries)
    .where(eq(wordbookEntries.userId, user.id))
    .orderBy(desc(wordbookEntries.createdAt))
  return NextResponse.json({ entries: list })
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const { ids } = await req.json() as { ids: string[] }
  if (!Array.isArray(ids) || !ids.length) return NextResponse.json({ error: 'ids_required' }, { status: 400 })
  await db.delete(wordbookEntries).where(and(eq(wordbookEntries.userId, user.id), inArray(wordbookEntries.id, ids)))
  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: GET/DELETE /api/wordbook"
```

---

### Task 8: POST /api/wordbook/export

**Files:**
- Create: `src/app/api/wordbook/export/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { wordbookEntries } from '@/db/schema'
import { sql } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })

  const { format, includeTranslation, ids } = await req.json() as {
    format: 'txt' | 'csv'
    includeTranslation: boolean
    ids?: string[]
  }

  // 联查 dictionary_entries 拿 translation
  const result = await db.execute(sql`
    SELECT w.word, d.translation_zh
    FROM wordbook_entries w
    LEFT JOIN dictionary_entries d ON d.word = w.word
    WHERE w.user_id = ${user.id}
    ${ids?.length ? sql`AND w.id IN (${sql.join(ids, sql`, `)})` : sql``}
    ORDER BY w.created_at DESC
  `)

  const rows = result.rows as { word: string; translation_zh: string | null }[]
  let body: string
  let contentType: string
  let filename: string

  if (format === 'csv') {
    const header = includeTranslation ? 'word,translation\n' : 'word\n'
    body = header + rows.map((r) => includeTranslation
      ? `"${r.word.replace(/"/g, '""')}","${(r.translation_zh ?? '').replace(/"/g, '""')}"`
      : `"${r.word.replace(/"/g, '""')}"`).join('\n')
    contentType = 'text/csv; charset=utf-8'
    filename = `wordbook-${new Date().toISOString().slice(0, 10)}.csv`
  } else {
    body = rows.map((r) => includeTranslation
      ? `${r.word.padEnd(20)} ${r.translation_zh ?? ''}`
      : r.word).join('\n')
    contentType = 'text/plain; charset=utf-8'
    filename = `wordbook-${new Date().toISOString().slice(0, 10)}.txt`
  }

  return new NextResponse(body, {
    headers: {
      'content-type': contentType,
      'content-disposition': `attachment; filename="${filename}"`,
    },
  })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: POST /api/wordbook/export (TXT/CSV, optional translation)"
```

---

### Task 9: 生词本页面 + WordList + ExportDialog

**Files:**
- Create: `src/components/wordbook/WordList.tsx`
- Create: `src/components/wordbook/ExportDialog.tsx`
- Create: `src/app/(app)/wordbook/page.tsx`

- [ ] **Step 1: 创建 ExportDialog**

```typescript
// src/components/wordbook/ExportDialog.tsx
'use client'

import { useState } from 'react'

interface Props {
  ids?: string[]
  onClose: () => void
}

export function ExportDialog({ ids, onClose }: Props) {
  const [format, setFormat] = useState<'txt' | 'csv'>('txt')
  const [includeTranslation, setIncludeTranslation] = useState(true)
  const [busy, setBusy] = useState(false)

  async function run() {
    setBusy(true)
    try {
      const r = await fetch('/api/wordbook/export', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ format, includeTranslation, ids }),
      })
      const blob = await r.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `wordbook.${format}`
      a.click()
      URL.revokeObjectURL(url)
      onClose()
    } finally { setBusy(false) }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-72 flex flex-col gap-3">
        <h3 className="font-semibold">导出 {ids?.length ?? '全部'} 个单词</h3>
        <label className="text-sm">
          格式
          <select value={format} onChange={(e) => setFormat(e.target.value as 'txt' | 'csv')} className="w-full border rounded px-2 py-1 mt-1">
            <option value="txt">TXT</option>
            <option value="csv">CSV</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={includeTranslation} onChange={(e) => setIncludeTranslation(e.target.checked)} />
          包含中文释义
        </label>
        <div className="flex gap-2 justify-end mt-2">
          <button onClick={onClose} className="text-sm px-3 py-1">取消</button>
          <button onClick={run} disabled={busy} className="text-sm bg-black text-white px-3 py-1 rounded">
            {busy ? '生成中…' : '下载'}
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 创建 WordList**

```typescript
// src/components/wordbook/WordList.tsx
'use client'

import { useState } from 'react'

interface Entry {
  id: string
  word: string
  createdAt: string
}

interface Props {
  entries: Entry[]
  onDelete: (ids: string[]) => void
  onExport: (ids: string[]) => void
}

export function WordList({ entries, onDelete, onExport }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set())

  function toggle(id: string) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id); else next.add(id)
    setSelected(next)
  }

  return (
    <div>
      {selected.size > 0 && (
        <div className="mb-3 flex gap-2 items-center bg-gray-100 px-3 py-2 rounded">
          <span className="text-sm">已选 {selected.size} 个</span>
          <button onClick={() => onExport([...selected])} className="text-sm border px-2 py-1 rounded bg-white">
            导出选中
          </button>
          <button onClick={() => { onDelete([...selected]); setSelected(new Set()) }} className="text-sm border border-red-300 text-red-600 px-2 py-1 rounded">
            删除选中
          </button>
        </div>
      )}
      <ul className="divide-y border rounded">
        {entries.map((e) => (
          <li key={e.id} className="flex items-center gap-3 px-3 py-2">
            <input
              type="checkbox"
              checked={selected.has(e.id)}
              onChange={() => toggle(e.id)}
            />
            <span className="font-mono">{e.word}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
```

- [ ] **Step 3: 创建生词本页面**

```typescript
// src/app/(app)/wordbook/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { WordList } from '@/components/wordbook/WordList'
import { ExportDialog } from '@/components/wordbook/ExportDialog'

interface Entry {
  id: string
  word: string
  createdAt: string
}

export default function WordbookPage() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [exportIds, setExportIds] = useState<string[] | null>(null)

  function reload() {
    fetch('/api/wordbook').then((r) => r.json()).then((d) => setEntries(d.entries || []))
  }
  useEffect(reload, [])

  async function handleDelete(ids: string[]) {
    await fetch('/api/wordbook', {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ids }),
    })
    reload()
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <header className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">生词本 ({entries.length})</h1>
        <button onClick={() => setExportIds([])} className="text-sm border px-3 py-1 rounded">
          导出全部
        </button>
      </header>
      <WordList entries={entries} onDelete={handleDelete} onExport={(ids) => setExportIds(ids)} />
      {exportIds !== null && (
        <ExportDialog ids={exportIds.length ? exportIds : undefined} onClose={() => setExportIds(null)} />
      )}
    </div>
  )
}
```

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: /wordbook with batch delete and TXT/CSV export"
```

---

### Task 10: 接入查词时自动入生词本

**Files:**
- Modify: `src/app/api/dictionary/word/route.ts`

- [ ] **Step 1: 修改 word 接口，命中后异步写入生词本（已登录用户）**

在路由末尾返回前加：

```typescript
if (user && result.rows.length) {
  // 异步写入，不阻塞响应
  void db.execute(sql`
    INSERT INTO wordbook_entries (user_id, word)
    VALUES (${user.id}, ${word})
    ON CONFLICT (user_id, word) DO NOTHING
  `).catch(() => {})
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: dictionary lookup auto-adds to wordbook for logged-in users"
```

---

## Phase 4: 答题历史页

### Task 11: GET /api/history（按 exam_set 分组）

**Files:**
- Create: `src/app/api/history/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { attemptSessions } from '@/db/schema'
import { and, desc, eq, sql } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })

  const rows = await db.execute(sql`
    SELECT exam_set_key,
           COUNT(*)::int AS submission_count,
           MAX(submitted_at) AS last_submitted_at
    FROM attempt_sessions
    WHERE user_id = ${user.id} AND status = 'submitted'
    GROUP BY exam_set_key
    ORDER BY MAX(submitted_at) DESC
  `)

  return NextResponse.json({ groups: rows.rows })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: GET /api/history grouped by exam_set_key"
```

---

### Task 12: 答题历史页

**Files:**
- Create: `src/app/(app)/history/page.tsx`

- [ ] **Step 1: 创建页面**

```typescript
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Group {
  exam_set_key: string
  submission_count: number
  last_submitted_at: string
}

export default function HistoryPage() {
  const [groups, setGroups] = useState<Group[]>([])

  useEffect(() => {
    fetch('/api/history').then((r) => r.json()).then((d) => setGroups(d.groups || []))
  }, [])

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">答题历史</h1>
      <ul className="divide-y border rounded">
        {groups.map((g) => {
          const m = g.exam_set_key.match(/^(\d{4})_(english_[12])$/)
          if (!m) return null
          const [, year, exam] = m
          const examLabel = exam === 'english_1' ? '英语一' : '英语二'
          return (
            <li key={g.exam_set_key} className="flex justify-between items-center px-4 py-3">
              <div>
                <p className="font-medium">{year} {examLabel}</p>
                <p className="text-xs text-gray-500">
                  提交 {g.submission_count} 次 · 上次 {new Date(g.last_submitted_at).toLocaleString('zh-CN')}
                </p>
              </div>
              <Link
                href={`/reader/${year}/${exam.replace('english_', 'english-')}/reading_text_1`}
                className="text-sm text-blue-600 hover:underline"
              >
                继续
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: /history page grouped by exam set"
```

---

## Phase 5: 营销首页

### Task 13: 营销首页改造

**Files:**
- Modify: `src/app/(marketing)/page.tsx`

- [ ] **Step 1: 替换为更完整营销首页**

```tsx
import Link from 'next/link'

const FEATURES = [
  { icon: '📖', title: '克制阅读器', desc: '卷子永远是主角，工具按需出现' },
  { icon: '✨', title: '点击查词', desc: '77 万 ECDICT 词条，秒查不打断' },
  { icon: '📊', title: '答题复盘', desc: '错题历史按试卷套分组，不显示分数，只看对错' },
  { icon: '📤', title: '上传自己的题', desc: 'PDF/Word 自动解析为可点击试卷' },
  { icon: '🔥', title: '学习打卡', desc: '目标考研日倒计时，累计天数热力图' },
]

export default function MarketingHomePage() {
  return (
    <main className="min-h-screen">
      <section className="text-center py-20 px-6">
        <h1 className="text-5xl font-bold tracking-tight">考研英语真题阅读器</h1>
        <p className="text-xl text-gray-500 mt-4">
          一站做完阅读、查词、答题、复盘
        </p>
        <div className="flex gap-3 justify-center mt-8">
          <Link href="/login" className="bg-black text-white px-6 py-3 rounded-md hover:bg-gray-800">
            立即开始
          </Link>
          <Link href="/pricing" className="border border-gray-300 px-6 py-3 rounded-md hover:bg-gray-50">
            查看会员
          </Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-20 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {FEATURES.map((f) => (
          <div key={f.title} className="border rounded-xl p-6">
            <div className="text-3xl mb-2">{f.icon}</div>
            <h3 className="font-semibold">{f.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{f.desc}</p>
          </div>
        ))}
      </section>

      <footer className="border-t py-6 text-center text-xs text-gray-400">
        © 2026 考研英语阅读器 · <span id="icp-placeholder">ICP 备案中</span>
      </footer>
    </main>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: marketing home with 5-feature grid + CTA"
```

---

### Task 14: favicon + OG 卡片

**Files:**
- Create: `public/favicon.ico`
- Create: `public/og.png`

- [ ] **Step 1: 用图工具生成 favicon.ico（建议在线工具：favicon.io）**

- [ ] **Step 2: 用设计工具生成 1200×630 OG 卡片，保存为 public/og.png**

- [ ] **Step 3: 在 root layout 添加 metadata**

修改 `src/app/layout.tsx`：

```tsx
export const metadata: Metadata = {
  title: { default: '考研英语真题阅读器', template: '%s - 考研英语真题阅读器' },
  description: '一站做完阅读、查词、答题、复盘。近 10 年考研英语真题全套，免费使用。',
  openGraph: {
    title: '考研英语真题阅读器',
    description: '一站做完阅读、查词、答题、复盘',
    images: ['/og.png'],
  },
  icons: { icon: '/favicon.ico' },
}
```

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: add favicon, og image, root metadata"
```

---

## Phase 6: 监控与日志

### Task 15: 接入 pino 日志

**Files:**
- Create: `src/lib/logger.ts`
- Modify: `package.json`

- [ ] **Step 1: 安装 pino**

```bash
npm install pino
```

- [ ] **Step 2: 创建 logger.ts**

```typescript
import pino from 'pino'

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  base: { service: 'exam-reader' },
})
```

- [ ] **Step 3: 把关键 API 路由的 try/catch 改为用 logger**

示例（修改 `src/app/api/upload/route.ts`）：

```typescript
import { logger } from '@/lib/logger'

// 在 catch 块：
logger.error({ err, userId: user?.id }, 'upload failed')
```

类似改造 wechat-pay webhook、parse polish、checkin 等路由。

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: add pino logger and instrument key error paths"
```

---

### Task 16: 接入 Sentry（前端错误）

**Files:**
- Modify: `package.json`
- Create: `sentry.client.config.ts`
- Create: `sentry.server.config.ts`

- [ ] **Step 1: 安装 Sentry**

```bash
npm install @sentry/nextjs
```

- [ ] **Step 2: 运行 Sentry wizard（按提示填 DSN）**

```bash
npx @sentry/wizard@latest -i nextjs
```

向导会自动创建 `sentry.client.config.ts` 和 `sentry.server.config.ts`，并修改 next.config.ts。

- [ ] **Step 3: 在 .env.example 加 SENTRY_DSN（虽然 wizard 应该已加）**

```text
NEXT_PUBLIC_SENTRY_DSN="https://...@sentry.io/..."
SENTRY_AUTH_TOKEN="<for source maps>"
```

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: integrate Sentry for client+server error capture"
```

---

## Phase 7: 部署准备

### Task 17: 写部署脚本

**Files:**
- Create: `deploy/README.md`
- Create: `deploy/ecosystem.config.js`
- Create: `deploy/nginx.conf.example`
- Create: `deploy/setup-server.sh`

- [ ] **Step 1: PM2 配置**

```javascript
// deploy/ecosystem.config.js
module.exports = {
  apps: [{
    name: 'exam-reader',
    script: 'node_modules/next/dist/bin/next',
    args: 'start -p 3000',
    cwd: '/var/www/exam-reader',
    instances: 1,
    autorestart: true,
    max_memory_restart: '1G',
    env: { NODE_ENV: 'production' },
    error_file: '/var/log/exam-reader/err.log',
    out_file: '/var/log/exam-reader/out.log',
  }],
}
```

- [ ] **Step 2: Nginx 配置**

```nginx
# deploy/nginx.conf.example
server {
  listen 80;
  server_name your-domain.com;
  return 301 https://$host$request_uri;
}

server {
  listen 443 ssl http2;
  server_name your-domain.com;

  ssl_certificate     /etc/letsencrypt/live/your-domain.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

  client_max_body_size 50M;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
  }
}
```

- [ ] **Step 3: 初始化脚本**

```bash
#!/bin/bash
# deploy/setup-server.sh
# 在新阿里云 ECS 上一键初始化（Ubuntu 22.04）

set -e

# 系统依赖
apt update && apt upgrade -y
apt install -y curl git nginx certbot python3-certbot-nginx ufw

# Node 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | bash
apt install -y nodejs

# PM2
npm install -g pm2

# 防火墙
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

# 日志目录
mkdir -p /var/log/exam-reader
mkdir -p /var/www/exam-reader

echo "Server ready. Next: git clone, npm install, npm run build, pm2 start deploy/ecosystem.config.js"
```

- [ ] **Step 4: 部署 README**

```markdown
# 部署指南

## 1. 阿里云 ECS 初始化

\`\`\`bash
scp deploy/setup-server.sh root@SERVER_IP:/root/
ssh root@SERVER_IP bash /root/setup-server.sh
\`\`\`

## 2. 拉代码与构建

\`\`\`bash
cd /var/www/exam-reader
git clone https://github.com/YOUR/REPO.git .
cp .env.example .env.local
# 编辑 .env.local 填入生产环境值（数据库、SMS、OSS、微信、Sentry...）
npm install
npm run build
\`\`\`

## 3. 启动

\`\`\`bash
pm2 start deploy/ecosystem.config.js
pm2 save
pm2 startup  # 跟随提示执行返回的命令使开机自启
\`\`\`

## 4. Nginx + HTTPS

\`\`\`bash
cp deploy/nginx.conf.example /etc/nginx/sites-available/exam-reader
ln -sf /etc/nginx/sites-available/exam-reader /etc/nginx/sites-enabled/exam-reader
# 编辑替换 your-domain.com
nginx -t && systemctl reload nginx
certbot --nginx -d your-domain.com
\`\`\`

## 5. 数据库迁移

\`\`\`bash
npm run db:push
\`\`\`

## 6. 验证

访问 https://your-domain.com，登录、做题、上传一遍流程。
```

- [ ] **Step 5: 提交**

```bash
git add deploy
git commit -m "feat: add deploy scripts and README for Aliyun ECS"
```

---

### Task 18: ICP 备案准备清单（不写代码）

**Files:**
- Create: `deploy/ICP-CHECKLIST.md`

- [ ] **Step 1: 写一份备案清单**

```markdown
# ICP 备案清单

## 主体材料
- [ ] 个人/企业证件（身份证 / 营业执照）
- [ ] 联系方式：手机号、邮箱、应急联系人
- [ ] 真实姓名核验视频

## 服务器材料
- [ ] 阿里云 ECS 实例 ID
- [ ] 阿里云备案服务号

## 网站材料
- [ ] 域名（已在阿里云购买并实名）
- [ ] 网站名称："考研英语真题阅读器"
- [ ] 网站负责人
- [ ] 网站内容说明：教育类，提供考研英语真题练习与查词工具

## 流程
1. 阿里云控制台 → 备案 → 新增备案
2. 录入主体 + 域名 + 网站信息
3. 等管局初审（3-5 工作日）
4. 通过后做"短信核验"
5. 等管局批复（10-20 工作日）
6. 拿到备案号 → 在站点底部展示

## 备案后
- 更新 `src/app/(marketing)/page.tsx` 中 `id="icp-placeholder"` 处的实际备案号
```

- [ ] **Step 2: 提交**

```bash
git add deploy/ICP-CHECKLIST.md
git commit -m "docs: add ICP filing checklist"
```

---

## Phase 8: 上线 Smoke Test

### Task 19: 生产环境 Smoke Test

**Files:**
- 无

- [ ] **Step 1: 在生产环境跑一遍核心流程**

1. 访问 `https://your-domain.com` → 看到营销首页
2. /login → 手机号收码登录
3. /onboarding → 选英语一
4. / → 看到 5 年 × 8 section
5. 进 reader → 答 5 题 → 交卷 → 看对错
6. /upload → 传 docx → 进 ParseEditor
7. /pricing → 月度会员 → 微信支付 → 跳回会员中心
8. /checkin → 创建挑战 → 看到打卡状态
9. /wordbook → 看到自动收录的单词 → 导出 TXT
10. /history → 看到答题历史分组

- [ ] **Step 2: 看监控**

打开 Sentry 控制台，确认 sourcemap 上传成功、无 unexpected errors。
打开阿里云 SLS，确认有应用日志流入。

- [ ] **Step 3: 提交**

```bash
git commit --allow-empty -m "chore: production smoke test pass"
```

---

### Task 20: 合并 + Tag v1.0.0

- [ ] **Step 1: 合并**

```bash
git checkout main
git merge m4-polish-launch --no-ff -m "feat(m4): visual polish, history, wordbook export, marketing, deploy"
git branch -d m4-polish-launch
```

- [ ] **Step 2: 打标签**

```bash
git tag -a v1.0.0 -m "考研英语真题阅读器 V1 公开版"
git push origin main --tags
```

- [ ] **Step 3: 在生产环境拉新版本上线**

```bash
ssh root@SERVER_IP
cd /var/www/exam-reader
git fetch && git checkout v1.0.0
npm install
npm run build
pm2 restart exam-reader
```

---

## 验收 Checklist

- [ ] 顶栏半透明浅色、答题条悬浮托盘、阅读区纸张感
- [ ] 阅读器右上角抽屉显示当前试卷套历史，按 5 分钟窗口聚合
- [ ] /wordbook 支持批量删除、TXT/CSV 导出、可选包含中文
- [ ] /history 按试卷套分组显示
- [ ] 营销首页有 5 功能卡片 + CTA
- [ ] favicon、OG 卡片就位
- [ ] Sentry 接入并能捕获前后端错误
- [ ] pino 日志输出关键路径
- [ ] PM2 + Nginx + HTTPS 工作正常
- [ ] ICP 备案号显示在 footer
- [ ] 生产环境通过 smoke test
- [ ] v1.0.0 tag 已发布
