# M1 Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把现有 Vite + React 阅读器迁移到 Next.js 15 全栈，建立全部 V1 数据模型，接入手机号+微信登录，实现试卷库首页（Tab 切换、年份卡片、进度角标、继续上次）。

**Architecture:** Next.js 15 App Router 全栈（前后端同仓），React 19 + Tailwind v4 + Drizzle ORM + Neon Postgres + better-auth。现有阅读器组件按文件迁移到 `src/components/reader/`，原 `server/dictionary-api.mjs` 改为 Next.js Route Handler。本地通过 `pnpm dev` 单进程启动前后端。

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Drizzle ORM, Neon Postgres, better-auth, 阿里云 SMS SDK, 微信开放平台 OAuth2

**前置条件**：
- Neon 账号已有，`dictionary_entries` 表已导入 77 万条 ECDICT 词条
- 阿里云账号注册中（短信 SignName 和 TemplateCode 申请约 1-2 天）
- 微信开放平台账号注册中（"网站应用"审核约 7 天）

---

## File Structure

```text
exam-reader-prototype/
├── next.config.ts                          (新)
├── tsconfig.json                           (改造，Next.js 模板)
├── package.json                            (改造，加 Next + Drizzle + better-auth)
├── postcss.config.mjs                      (新，Tailwind v4)
├── drizzle.config.ts                       (新)
├── .env.example                            (改造，加新环境变量)
│
├── src/
│   ├── app/
│   │   ├── layout.tsx                      (新，根布局)
│   │   ├── globals.css                     (从 index.css 迁移)
│   │   │
│   │   ├── (marketing)/
│   │   │   ├── layout.tsx                  (新，未登录布局)
│   │   │   ├── page.tsx                    (新，营销首页)
│   │   │   └── login/page.tsx              (新，登录页)
│   │   │
│   │   ├── (app)/
│   │   │   ├── layout.tsx                  (新，已登录布局 + auth guard)
│   │   │   ├── page.tsx                    (新，试卷库首页)
│   │   │   ├── reader/[year]/[exam]/[section]/page.tsx (新，阅读器路由)
│   │   │   └── onboarding/page.tsx         (新，首次登录引导)
│   │   │
│   │   └── api/
│   │       ├── auth/[...all]/route.ts      (新，better-auth handler)
│   │       ├── sms/send/route.ts           (新，发短信)
│   │       ├── wechat/qrcode/route.ts      (新，生成微信扫码登录二维码)
│   │       ├── wechat/callback/route.ts    (新，微信扫码回调)
│   │       ├── dictionary/batch/route.ts   (从 server/dictionary-api.mjs 迁移)
│   │       ├── papers/route.ts             (新，按 exam_type+year 列出)
│   │       ├── papers/[id]/route.ts        (新，单卷详情)
│   │       ├── me/route.ts                 (新，当前用户信息)
│   │       └── me/target-exam/route.ts     (新，更新备考目标)
│   │
│   ├── components/
│   │   ├── ui/                             (保留)
│   │   ├── reader/
│   │   │   ├── CommandBar.tsx              (移自 src/components/CommandBar.tsx)
│   │   │   ├── PaperSelector.tsx           (移)
│   │   │   ├── MoreMenu.tsx                (移)
│   │   │   ├── ReadingSurface.tsx          (移)
│   │   │   ├── BottomAnswerBar.tsx         (移)
│   │   │   └── ResultsDialog.tsx           (移)
│   │   ├── auth/
│   │   │   ├── PhoneLoginForm.tsx          (新)
│   │   │   ├── WechatLoginPanel.tsx        (新)
│   │   │   └── LogoutButton.tsx            (新)
│   │   └── home/
│   │       ├── ExamTabs.tsx                (新，英语一/二切换)
│   │       ├── ContinueLastCard.tsx        (新)
│   │       ├── YearCard.tsx                (新)
│   │       └── PaperLibrary.tsx            (新，组合上面三者)
│   │
│   ├── data/
│   │   └── sample-data.ts                  (保留为本地 fallback)
│   │
│   ├── hooks/
│   │   ├── use-timer.ts                    (保留)
│   │   └── use-mobile.ts                   (保留)
│   │
│   ├── lib/
│   │   ├── dictionary.ts                   (保留，前端调用)
│   │   ├── passage-words.ts                (保留)
│   │   ├── utils.ts                        (保留)
│   │   ├── auth.ts                         (新，better-auth 实例)
│   │   ├── auth-client.ts                  (新，better-auth React client)
│   │   ├── sms.ts                          (新，阿里云 SMS 封装)
│   │   ├── wechat.ts                       (新，微信 OAuth 封装)
│   │   └── exam-set.ts                     (新，exam_set_key 与年份/科目互转)
│   │
│   └── db/
│       ├── schema.ts                       (新，Drizzle 全部表)
│       ├── client.ts                       (新，db 连接)
│       └── migrations/                     (新，drizzle-kit 生成)
│
├── server/                                 (保留旧 dictionary-api.mjs 备份后删除)
├── db/                                     (保留 dictionary-schema.sql 作历史)
└── scripts/                                (保留)
```

---

## Phase 1: Next.js 脚手架与依赖

### Task 1: 备份现状并创建迁移分支

**Files:**
- 无新增

- [ ] **Step 1: 在 git 上创建迁移分支**

```bash
cd /Users/mima1234/Desktop/考研英语网站/exam-reader-prototype
git checkout -b m1-foundation
```

- [ ] **Step 2: 备份 src/App.tsx 旧入口为参考**

```bash
cp src/App.tsx src/App.vite-backup.tsx
```

- [ ] **Step 3: 提交基线**

```bash
git add -A
git commit -m "chore: backup pre-migration entry as App.vite-backup.tsx"
```

---

### Task 2: 安装 Next.js 15 与核心依赖

**Files:**
- Modify: `package.json`

- [ ] **Step 1: 安装 Next.js 15 + 配套**

```bash
npm install next@^15.1.0
npm install -D @next/eslint-plugin-next
```

- [ ] **Step 2: 安装 Drizzle ORM 与 better-auth**

```bash
npm install drizzle-orm
npm install -D drizzle-kit
npm install better-auth
```

- [ ] **Step 3: 安装短信和微信 OAuth 用到的库**

```bash
npm install @alicloud/dysmsapi20170525 @alicloud/openapi-client @alicloud/tea-util
npm install qrcode
npm install -D @types/qrcode
```

- [ ] **Step 4: 验证 package.json 中所有新依赖存在**

Run: `cat package.json | grep -E '(next|drizzle|better-auth|alicloud|qrcode)'`
Expected: 列出 next、drizzle-orm、drizzle-kit、better-auth、@alicloud/*、qrcode

- [ ] **Step 5: 提交依赖变更**

```bash
git add package.json package-lock.json
git commit -m "chore: install Next.js 15, Drizzle, better-auth, Aliyun SMS"
```

---

### Task 3: 改造 package.json scripts 与移除 Vite 入口

**Files:**
- Modify: `package.json`

- [ ] **Step 1: 替换 scripts 字段**

将 `package.json` 中 `"scripts"` 替换为：

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:generate": "drizzle-kit generate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "dict:download": "node scripts/download-ecdict.mjs",
    "dict:import": "node scripts/import-ecdict-to-neon.mjs"
  }
}
```

- [ ] **Step 2: 移除 Vite 相关 devDependencies**

```bash
npm uninstall vite @vitejs/plugin-react @tailwindcss/vite
```

- [ ] **Step 3: 安装 Tailwind v4 的 PostCSS 适配**

```bash
npm install -D @tailwindcss/postcss postcss
```

- [ ] **Step 4: 提交**

```bash
git add package.json package-lock.json
git commit -m "chore: switch scripts to Next.js, remove Vite deps, add Tailwind PostCSS"
```

---

### Task 4: 创建 Next.js 配置文件

**Files:**
- Create: `next.config.ts`
- Create: `postcss.config.mjs`
- Modify: `tsconfig.json`
- Delete: `vite.config.ts`

- [ ] **Step 1: 创建 next.config.ts**

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    typedRoutes: true,
  },
}

export default nextConfig
```

- [ ] **Step 2: 创建 postcss.config.mjs**

```javascript
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

- [ ] **Step 3: 用 Next.js 模板替换 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "src/App.vite-backup.tsx"]
}
```

- [ ] **Step 4: 删除 Vite 配置和 index.html**

```bash
rm vite.config.ts index.html
```

- [ ] **Step 5: 删除 tsconfig.app.json 与 tsconfig.node.json**

```bash
rm tsconfig.app.json tsconfig.node.json
```

- [ ] **Step 6: 提交**

```bash
git add -A
git commit -m "chore: configure Next.js, PostCSS, tsconfig; remove Vite configs"
```

---

### Task 5: 迁移现有组件到 components/reader/

**Files:**
- Move 6 components from `src/components/*.tsx` to `src/components/reader/`

- [ ] **Step 1: 创建目录**

```bash
mkdir -p src/components/reader
```

- [ ] **Step 2: 移动 6 个阅读器组件**

```bash
git mv src/components/CommandBar.tsx src/components/reader/CommandBar.tsx
git mv src/components/PaperSelector.tsx src/components/reader/PaperSelector.tsx
git mv src/components/MoreMenu.tsx src/components/reader/MoreMenu.tsx
git mv src/components/ReadingSurface.tsx src/components/reader/ReadingSurface.tsx
git mv src/components/BottomAnswerBar.tsx src/components/reader/BottomAnswerBar.tsx
git mv src/components/ResultsDialog.tsx src/components/reader/ResultsDialog.tsx
```

- [ ] **Step 3: 提交移动**

```bash
git commit -m "refactor: group reader components under components/reader/"
```

---

### Task 6: 创建 src/app/layout.tsx 根布局

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`

- [ ] **Step 1: 把 src/index.css 移成 globals.css**

```bash
git mv src/index.css src/app/globals.css
```

- [ ] **Step 2: 创建 src/app/layout.tsx**

```typescript
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '考研英语真题阅读器',
  description: '面向考研英语考生的克制型真题阅读器',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
```

- [ ] **Step 3: 删除旧的 src/main.tsx**

```bash
rm src/main.tsx
```

- [ ] **Step 4: 验证 globals.css 中 @import "tailwindcss" 这一行存在**

Run: `head -5 src/app/globals.css`
Expected: 第一行类似 `@import "tailwindcss";`，若不存在则补上：

```css
@import "tailwindcss";
```

- [ ] **Step 5: 提交**

```bash
git add -A
git commit -m "feat: add Next.js root layout and migrate global CSS"
```

---

### Task 7: 创建营销首页让 Next.js 能跑起来

**Files:**
- Create: `src/app/(marketing)/layout.tsx`
- Create: `src/app/(marketing)/page.tsx`

- [ ] **Step 1: 创建 marketing 路由组布局**

```typescript
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <main>{children}</main>
}
```

- [ ] **Step 2: 创建营销首页 placeholder**

```typescript
import Link from 'next/link'

export default function MarketingHomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-4xl font-bold">考研英语真题阅读器</h1>
      <p className="text-lg text-gray-600">克制型真题阅读器 · 一站完成阅读、答题、查词、复盘</p>
      <Link
        href="/login"
        className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800"
      >
        开始使用
      </Link>
    </div>
  )
}
```

- [ ] **Step 3: 启动开发服务器验证**

Run: `npm run dev`
Expected: 控制台显示 `Local: http://localhost:3000`，访问能看到"考研英语真题阅读器"标题。

- [ ] **Step 4: 停止服务器并提交**

按 Ctrl+C 停止 dev server。

```bash
git add -A
git commit -m "feat: add minimal marketing home page to verify Next.js boots"
```

---

## Phase 2: 数据库 Schema

### Task 8: 配置 Drizzle ORM

**Files:**
- Create: `drizzle.config.ts`
- Create: `src/db/client.ts`
- Modify: `.env.example`

- [ ] **Step 1: 创建 drizzle.config.ts**

```typescript
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
```

- [ ] **Step 2: 创建 src/db/client.ts**

```typescript
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required')
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

export const db = drizzle(pool)
export type Db = typeof db
```

- [ ] **Step 3: 更新 .env.example 加入必需环境变量**

```text
# 既有
DATABASE_URL="postgresql://USER:PASSWORD@HOST/dbname?sslmode=require"
DICTIONARY_BATCH_LIMIT=500
ECDICT_IMPORT_BATCH_SIZE=1000

# better-auth
BETTER_AUTH_SECRET="<openssl rand -hex 32 生成>"
BETTER_AUTH_URL="http://localhost:3000"

# 阿里云 SMS
ALIYUN_SMS_ACCESS_KEY_ID="<aliyun ak id>"
ALIYUN_SMS_ACCESS_KEY_SECRET="<aliyun ak secret>"
ALIYUN_SMS_SIGN_NAME="<已通过审核的签名>"
ALIYUN_SMS_TEMPLATE_CODE="<已通过审核的模板>"

# 微信开放平台（网站应用）
WECHAT_APP_ID="<wxabcd1234>"
WECHAT_APP_SECRET="<secret>"
WECHAT_REDIRECT_URI="http://localhost:3000/api/wechat/callback"
```

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: configure Drizzle ORM and document required env vars"
```

---

### Task 9: 写 users / sessions 表 schema

**Files:**
- Create: `src/db/schema.ts`

- [ ] **Step 1: 创建 schema.ts（用户+会话部分）**

```typescript
import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  text,
  date,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  phone: varchar('phone', { length: 20 }).unique(),
  wechatOpenid: varchar('wechat_openid', { length: 64 }).unique(),
  wechatUnionid: varchar('wechat_unionid', { length: 64 }),
  nickname: varchar('nickname', { length: 50 }),
  avatarUrl: text('avatar_url'),
  targetExam: varchar('target_exam', { length: 10 }),  // english_1 / english_2
  targetYear: integer('target_year'),
  emailVerified: boolean('email_verified').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  ipAddress: varchar('ip_address', { length: 64 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const verifications = pgTable('verifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  identifier: varchar('identifier', { length: 255 }).notNull(),  // phone or email
  value: varchar('value', { length: 10 }).notNull(),             // sms code
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
```

- [ ] **Step 2: 提交（先只提交用户系统，分批 push）**

```bash
git add src/db/schema.ts
git commit -m "feat: add users/sessions/verifications schema"
```

---

### Task 10: 写 memberships / orders 表 schema

**Files:**
- Modify: `src/db/schema.ts`

- [ ] **Step 1: 在 schema.ts 末尾追加**

```typescript
export const memberships = pgTable('memberships', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  tier: varchar('tier', { length: 20 }).notNull().default('free'),  // free / monthly / yearly
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  autoRenew: boolean('auto_renew').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amountCents: integer('amount_cents').notNull(),
  tier: varchar('tier', { length: 20 }).notNull(),
  wechatTransactionId: varchar('wechat_transaction_id', { length: 64 }),
  status: varchar('status', { length: 20 }).notNull().default('pending'), // pending/paid/refunded
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  paidAt: timestamp('paid_at', { withTimezone: true }),
})
```

- [ ] **Step 2: 提交**

```bash
git add src/db/schema.ts
git commit -m "feat: add memberships and orders schema"
```

---

### Task 11: 写 papers / questions 表 schema

**Files:**
- Modify: `src/db/schema.ts`

- [ ] **Step 1: 在 schema.ts 末尾追加**

```typescript
export const papers = pgTable(
  'papers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ownerUserId: uuid('owner_user_id').references(() => users.id, { onDelete: 'cascade' }),
    source: varchar('source', { length: 20 }).notNull(), // official / user_upload
    title: varchar('title', { length: 200 }).notNull(),
    year: integer('year'),
    examType: varchar('exam_type', { length: 10 }),       // english_1 / english_2
    section: varchar('section', { length: 20 }),          // reading_text_1..4 / cloze / new_question / translation / writing
    originalFileUrl: text('original_file_url'),
    parsedData: jsonb('parsed_data'),
    parseStatus: varchar('parse_status', { length: 20 }).notNull().default('ready'),
    parseMethod: varchar('parse_method', { length: 20 }),
    isInteractive: boolean('is_interactive').notNull().default(true),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    yearExamSectionIdx: index('papers_year_exam_section_idx').on(t.year, t.examType, t.section),
  })
)

export const questions = pgTable(
  'questions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
    questionNumber: integer('question_number').notNull(),
    questionType: varchar('question_type', { length: 20 }).notNull(),
    stem: text('stem').notNull(),
    options: jsonb('options'),
    correctAnswer: jsonb('correct_answer'),
    explanation: text('explanation'),
    positionAnchor: jsonb('position_anchor'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    paperQuestionNumberUnique: uniqueIndex('questions_paper_qnum_unique').on(t.paperId, t.questionNumber),
  })
)
```

- [ ] **Step 2: 提交**

```bash
git add src/db/schema.ts
git commit -m "feat: add papers and questions schema with multi-question-type support"
```

---

### Task 12: 写 attempt_sessions / attempts / annotations / wordbook / upload_quota / checkin 表 schema

**Files:**
- Modify: `src/db/schema.ts`

- [ ] **Step 1: 在 schema.ts 末尾追加**

```typescript
export const attemptSessions = pgTable(
  'attempt_sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
    examSetKey: varchar('exam_set_key', { length: 50 }).notNull(),  // e.g. "2024_english_1"
    status: varchar('status', { length: 20 }).notNull().default('in_progress'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
    totalQuestions: integer('total_questions'),
    correctCount: integer('correct_count'),
    wrongCount: integer('wrong_count'),
    durationSeconds: integer('duration_seconds'),
  },
  (t) => ({
    userExamSetSubmittedIdx: index('att_sessions_user_set_submitted_idx').on(
      t.userId, t.examSetKey, t.submittedAt,
    ),
  })
)

export const attempts = pgTable('attempts', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').notNull().references(() => attemptSessions.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
  questionId: uuid('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  selectedAnswer: jsonb('selected_answer'),
  isCorrect: boolean('is_correct'),
  durationSeconds: integer('duration_seconds'),
  attemptedAt: timestamp('attempted_at', { withTimezone: true }).notNull().defaultNow(),
})

export const annotations = pgTable('annotations', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 20 }).notNull(),  // highlight / note / handwriting
  anchor: jsonb('anchor').notNull(),
  content: text('content'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const wordbookEntries = pgTable(
  'wordbook_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    word: varchar('word', { length: 100 }).notNull(),
    sourcePaperId: uuid('source_paper_id').references(() => papers.id, { onDelete: 'set null' }),
    sourceContext: text('source_context'),
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userWordUnique: uniqueIndex('wordbook_user_word_unique').on(t.userId, t.word),
  })
)

export const uploadQuotaLog = pgTable('upload_quota_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
  month: varchar('month', { length: 7 }).notNull(),  // YYYY-MM
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const checkinSettings = pgTable('checkin_settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  dailyTargetType: varchar('daily_target_type', { length: 20 }).notNull(), // article / paper
  dailyTargetCount: integer('daily_target_count').notNull().default(1),
  targetDate: date('target_date').notNull(),
  challengeName: varchar('challenge_name', { length: 50 }),
  enabled: boolean('enabled').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const checkins = pgTable(
  'checkins',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    date: date('date').notNull(),
    completedArticles: integer('completed_articles').notNull().default(0),
    completedPapers: integer('completed_papers').notNull().default(0),
    triggerPaperId: uuid('trigger_paper_id').references(() => papers.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userDateUnique: uniqueIndex('checkins_user_date_unique').on(t.userId, t.date),
  })
)
```

- [ ] **Step 2: 提交**

```bash
git add src/db/schema.ts
git commit -m "feat: add attempt/annotation/wordbook/quota/checkin schema"
```

---

### Task 13: 生成并推送数据库迁移

**Files:**
- Generated: `src/db/migrations/*.sql`

- [ ] **Step 1: 确认 .env.local 中 DATABASE_URL 已设**

Run: `grep DATABASE_URL .env.local | head -1`
Expected: 一行包含 `postgresql://...`，若无则复制 .env.example 并填实际值。

- [ ] **Step 2: 生成迁移**

Run: `npm run db:generate`
Expected: `src/db/migrations/0000_*.sql` 文件生成，包含 CREATE TABLE 语句。

- [ ] **Step 3: 推送到 Neon**

Run: `npm run db:push`
Expected: 控制台显示 `[✓] Changes applied`，期间可能问 "Do you want to push these changes?"，输入 `y` 确认。

- [ ] **Step 4: 验证表已创建**

Run: 进入 Neon 控制台或用 psql 连接，执行 `\dt`，应看到全部 13 张新表（users, sessions, verifications, memberships, orders, papers, questions, attempt_sessions, attempts, annotations, wordbook_entries, upload_quota_log, checkin_settings, checkins） + 既有的 dictionary_entries。

- [ ] **Step 5: 提交迁移文件**

```bash
git add src/db/migrations
git commit -m "feat: generate and apply initial migration with 13 new tables"
```

---

## Phase 3: 用户认证（手机号 + 短信）

### Task 14: 配置 better-auth 实例

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/lib/auth-client.ts`

- [ ] **Step 1: 创建 src/lib/auth.ts**

```typescript
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '@/db/client'
import * as schema from '@/db/schema'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.users,
      session: schema.sessions,
      verification: schema.verifications,
    },
  }),
  emailAndPassword: { enabled: false },
  user: {
    additionalFields: {
      phone: { type: 'string', required: false },
      wechatOpenid: { type: 'string', required: false },
      targetExam: { type: 'string', required: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,    // 30 天
    updateAge: 60 * 60 * 24,          // 每天刷新
  },
})

export type Session = typeof auth.$Infer.Session
```

- [ ] **Step 2: 创建 src/lib/auth-client.ts**

```typescript
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || 'http://localhost:3000',
})

export const { useSession, signOut } = authClient
```

- [ ] **Step 3: 提交**

```bash
git add src/lib/auth.ts src/lib/auth-client.ts
git commit -m "feat: configure better-auth with Drizzle adapter"
```

---

### Task 15: 暴露 better-auth API 路由

**Files:**
- Create: `src/app/api/auth/[...all]/route.ts`

- [ ] **Step 1: 创建 catch-all 路由**

```typescript
import { auth } from '@/lib/auth'
import { toNextJsHandler } from 'better-auth/next-js'

export const { GET, POST } = toNextJsHandler(auth)
```

- [ ] **Step 2: 启动 dev 验证 /api/auth/ok 返回有效响应**

Run: `npm run dev`
Run（另一终端）: `curl http://localhost:3000/api/auth/ok`
Expected: 返回 200 状态或 JSON（视 better-auth 版本，关键是不是 500）

按 Ctrl+C 停止 dev。

- [ ] **Step 3: 提交**

```bash
git add src/app/api/auth
git commit -m "feat: expose better-auth API routes"
```

---

### Task 16: 阿里云 SMS 封装

**Files:**
- Create: `src/lib/sms.ts`

- [ ] **Step 1: 创建 src/lib/sms.ts**

```typescript
import Dysmsapi, * as $Dysmsapi from '@alicloud/dysmsapi20170525'
import * as $OpenApi from '@alicloud/openapi-client'

let client: Dysmsapi | null = null

function getClient(): Dysmsapi {
  if (client) return client
  if (!process.env.ALIYUN_SMS_ACCESS_KEY_ID || !process.env.ALIYUN_SMS_ACCESS_KEY_SECRET) {
    throw new Error('Aliyun SMS credentials missing')
  }
  const config = new $OpenApi.Config({
    accessKeyId: process.env.ALIYUN_SMS_ACCESS_KEY_ID,
    accessKeySecret: process.env.ALIYUN_SMS_ACCESS_KEY_SECRET,
    endpoint: 'dysmsapi.aliyuncs.com',
  })
  client = new Dysmsapi(config)
  return client
}

export function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export async function sendSmsCode(phone: string, code: string): Promise<void> {
  const req = new $Dysmsapi.SendSmsRequest({
    phoneNumbers: phone,
    signName: process.env.ALIYUN_SMS_SIGN_NAME!,
    templateCode: process.env.ALIYUN_SMS_TEMPLATE_CODE!,
    templateParam: JSON.stringify({ code }),
  })
  const resp = await getClient().sendSms(req)
  if (resp.body?.code !== 'OK') {
    throw new Error(`SMS failed: ${resp.body?.message ?? 'unknown'}`)
  }
}
```

- [ ] **Step 2: 提交**

```bash
git add src/lib/sms.ts
git commit -m "feat: add Aliyun SMS client and code generator"
```

---

### Task 17: 实现 /api/sms/send 接口

**Files:**
- Create: `src/app/api/sms/send/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { verifications } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { generateCode, sendSmsCode } from '@/lib/sms'

const PHONE_RE = /^1[3-9]\d{9}$/

export async function POST(req: NextRequest) {
  const { phone } = await req.json()
  if (!PHONE_RE.test(phone)) {
    return NextResponse.json({ error: 'invalid_phone' }, { status: 400 })
  }

  // 频控：60 秒内不能重复发
  const existing = await db
    .select()
    .from(verifications)
    .where(eq(verifications.identifier, phone))
    .limit(1)
  if (existing.length && existing[0].createdAt > new Date(Date.now() - 60_000)) {
    return NextResponse.json({ error: 'too_frequent' }, { status: 429 })
  }

  const code = generateCode()
  await db.delete(verifications).where(eq(verifications.identifier, phone))
  await db.insert(verifications).values({
    identifier: phone,
    value: code,
    expiresAt: new Date(Date.now() + 5 * 60_000), // 5 分钟有效
  })

  await sendSmsCode(phone, code)

  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 2: 提交**

```bash
git add src/app/api/sms
git commit -m "feat: add /api/sms/send with 60s rate limit and 5min code TTL"
```

---

### Task 18: 实现手机号登录验证 + 创建/登录 session

**Files:**
- Create: `src/app/api/sms/verify/route.ts`

- [ ] **Step 1: 创建验证路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { users, sessions, verifications } from '@/db/schema'
import { and, eq, gt } from 'drizzle-orm'
import { randomUUID, randomBytes } from 'node:crypto'

const PHONE_RE = /^1[3-9]\d{9}$/

export async function POST(req: NextRequest) {
  const { phone, code } = await req.json()
  if (!PHONE_RE.test(phone) || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: 'invalid_input' }, { status: 400 })
  }

  const record = await db
    .select()
    .from(verifications)
    .where(
      and(
        eq(verifications.identifier, phone),
        eq(verifications.value, code),
        gt(verifications.expiresAt, new Date()),
      ),
    )
    .limit(1)

  if (!record.length) {
    return NextResponse.json({ error: 'invalid_code' }, { status: 400 })
  }

  // 删除已用验证
  await db.delete(verifications).where(eq(verifications.identifier, phone))

  // upsert user
  let user = (await db.select().from(users).where(eq(users.phone, phone)).limit(1))[0]
  if (!user) {
    const inserted = await db.insert(users).values({ phone }).returning()
    user = inserted[0]
  }

  // 创建 session token
  const token = randomBytes(32).toString('hex')
  const sessionRow = await db.insert(sessions).values({
    userId: user.id,
    token,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  }).returning()

  const res = NextResponse.json({
    ok: true,
    isNewUser: !user.targetExam,
  })
  res.cookies.set('session_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60,
    path: '/',
  })
  return res
}
```

- [ ] **Step 2: 提交**

```bash
git add src/app/api/sms/verify
git commit -m "feat: verify SMS code and issue session cookie"
```

---

### Task 19: 实现 PhoneLoginForm 组件

**Files:**
- Create: `src/components/auth/PhoneLoginForm.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

export function PhoneLoginForm() {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function startCooldown() {
    setCooldown(60)
    const t = setInterval(() => {
      setCooldown((s) => {
        if (s <= 1) { clearInterval(t); return 0 }
        return s - 1
      })
    }, 1000)
  }

  async function sendCode() {
    setError(null)
    const res = await fetch('/api/sms/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone }),
    })
    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'send_failed')
      return
    }
    startCooldown()
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const res = await fetch('/api/sms/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'verify_failed')
        return
      }
      const data = await res.json()
      router.push(data.isNewUser ? '/onboarding' : '/')
    })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 w-72">
      <input
        type="tel"
        placeholder="手机号"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="border rounded-md px-3 py-2"
        required
      />
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="6 位验证码"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="flex-1 border rounded-md px-3 py-2"
          required
        />
        <button
          type="button"
          onClick={sendCode}
          disabled={!/^1[3-9]\d{9}$/.test(phone) || cooldown > 0}
          className="px-3 py-2 border rounded-md text-sm disabled:opacity-50"
        >
          {cooldown > 0 ? `${cooldown}s` : '获取验证码'}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="bg-black text-white rounded-md py-2 disabled:opacity-50"
      >
        {pending ? '登录中…' : '登录 / 注册'}
      </button>
    </form>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add src/components/auth/PhoneLoginForm.tsx
git commit -m "feat: add PhoneLoginForm with cooldown and SMS verify"
```

---

### Task 20: 创建登录页

**Files:**
- Create: `src/app/(marketing)/login/page.tsx`

- [ ] **Step 1: 创建登录页**

```typescript
import { PhoneLoginForm } from '@/components/auth/PhoneLoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-3xl font-bold">登录 / 注册</h1>
      <PhoneLoginForm />
      <p className="text-sm text-gray-500">
        微信扫码登录在 PC 端可用，移动端请用手机号
      </p>
    </div>
  )
}
```

- [ ] **Step 2: 手动验证：发短信、收码、登录跳转**

Run: `npm run dev`
访问 `http://localhost:3000/login`，输入测试手机号、点击"获取验证码"，确认手机收到，输入码，确认登录后跳到 `/onboarding`（新用户）或 `/`（老用户）。

按 Ctrl+C 停止。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: add /login page"
```

---

### Task 21: 实现 /api/me 与 session middleware

**Files:**
- Create: `src/lib/session.ts`
- Create: `src/app/api/me/route.ts`

- [ ] **Step 1: 创建 session 读取工具**

```typescript
import { cookies } from 'next/headers'
import { db } from '@/db/client'
import { sessions, users } from '@/db/schema'
import { and, eq, gt } from 'drizzle-orm'

export async function getSessionUser() {
  const token = (await cookies()).get('session_token')?.value
  if (!token) return null
  const row = (await db
    .select({
      user: users,
      session: sessions,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())))
    .limit(1))[0]
  return row ? row.user : null
}
```

- [ ] **Step 2: 创建 /api/me 路由**

```typescript
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ user: null }, { status: 401 })
  return NextResponse.json({
    user: {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      targetExam: user.targetExam,
      targetYear: user.targetYear,
    },
  })
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: add session util and /api/me endpoint"
```

---

### Task 22: 实现 (app) 路由组的 auth guard

**Files:**
- Create: `src/app/(app)/layout.tsx`

- [ ] **Step 1: 创建已登录布局**

```typescript
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/session'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getSessionUser()
  if (!user) redirect('/login')
  return <>{children}</>
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: protect (app) route group with auth guard"
```

---

### Task 23: 实现首次登录引导页

**Files:**
- Create: `src/app/(app)/onboarding/page.tsx`
- Create: `src/app/api/me/target-exam/route.ts`

- [ ] **Step 1: 创建 PATCH 接口设置 targetExam**

```typescript
// src/app/api/me/target-exam/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const { targetExam } = await req.json()
  if (targetExam !== 'english_1' && targetExam !== 'english_2') {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }
  await db.update(users).set({ targetExam, updatedAt: new Date() }).where(eq(users.id, user.id))
  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 2: 创建引导页**

```typescript
// src/app/(app)/onboarding/page.tsx
'use client'

import { useRouter } from 'next/navigation'

export default function OnboardingPage() {
  const router = useRouter()
  async function pick(targetExam: 'english_1' | 'english_2') {
    await fetch('/api/me/target-exam', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ targetExam }),
    })
    router.push('/')
  }
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-2xl font-semibold">你考英语几？</h1>
      <p className="text-gray-500">这个会决定你打开网站时默认看到的试卷</p>
      <div className="grid grid-cols-2 gap-4 w-80">
        <button
          onClick={() => pick('english_1')}
          className="border rounded-lg px-6 py-4 hover:bg-gray-50"
        >
          英语一
        </button>
        <button
          onClick={() => pick('english_2')}
          className="border rounded-lg px-6 py-4 hover:bg-gray-50"
        >
          英语二
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: add onboarding flow to pick english_1 or english_2"
```

---

## Phase 4: 微信 PC 扫码登录（V1 跳过，留待后续里程碑）

> **状态：V1 不做。** 用户决定 V1 先用手机号 + 短信单一登录方式上线，微信扫码留到 M3 之后再补。
> Codex 执行时直接跳过 Task 24、25、26，进入 Task 27。
> 这里保留任务定义供后续启用时参考。

### Task 24: 微信 OAuth 工具与二维码生成

**Files:**
- Create: `src/lib/wechat.ts`
- Create: `src/app/api/wechat/qrcode/route.ts`

- [ ] **Step 1: 创建 src/lib/wechat.ts**

```typescript
import { randomBytes } from 'node:crypto'

export interface WechatLoginState {
  state: string
  createdAt: number
}

const stateStore = new Map<string, WechatLoginState>()

export function createState(): string {
  const state = randomBytes(16).toString('hex')
  stateStore.set(state, { state, createdAt: Date.now() })
  // 清理过期 state（10 分钟）
  for (const [k, v] of stateStore) {
    if (Date.now() - v.createdAt > 10 * 60_000) stateStore.delete(k)
  }
  return state
}

export function consumeState(state: string): boolean {
  if (!stateStore.has(state)) return false
  stateStore.delete(state)
  return true
}

export function buildAuthUrl(state: string): string {
  const appId = process.env.WECHAT_APP_ID!
  const redirect = encodeURIComponent(process.env.WECHAT_REDIRECT_URI!)
  return `https://open.weixin.qq.com/connect/qrconnect?appid=${appId}&redirect_uri=${redirect}&response_type=code&scope=snsapi_login&state=${state}#wechat_redirect`
}

export interface WechatTokenResp {
  access_token: string
  openid: string
  unionid?: string
  scope: string
}

export interface WechatUserInfo {
  openid: string
  unionid?: string
  nickname?: string
  headimgurl?: string
}

export async function exchangeCodeForToken(code: string): Promise<WechatTokenResp> {
  const url = `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${process.env.WECHAT_APP_ID}&secret=${process.env.WECHAT_APP_SECRET}&code=${code}&grant_type=authorization_code`
  const resp = await fetch(url)
  const data = (await resp.json()) as Record<string, unknown>
  if ('errcode' in data) throw new Error(`wechat_token_err: ${JSON.stringify(data)}`)
  return data as unknown as WechatTokenResp
}

export async function fetchUserInfo(accessToken: string, openid: string): Promise<WechatUserInfo> {
  const url = `https://api.weixin.qq.com/sns/userinfo?access_token=${accessToken}&openid=${openid}&lang=zh_CN`
  const resp = await fetch(url)
  return resp.json()
}
```

- [ ] **Step 2: 创建二维码生成路由**

```typescript
// src/app/api/wechat/qrcode/route.ts
import { NextResponse } from 'next/server'
import QRCode from 'qrcode'
import { createState, buildAuthUrl } from '@/lib/wechat'

export async function GET() {
  const state = createState()
  const url = buildAuthUrl(state)
  const dataUrl = await QRCode.toDataURL(url, { width: 240 })
  return NextResponse.json({ state, dataUrl })
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: add wechat OAuth helpers and qrcode endpoint"
```

---

### Task 25: 微信回调 + 用户 upsert + Session 创建

**Files:**
- Create: `src/app/api/wechat/callback/route.ts`
- Create: `src/app/api/wechat/poll/route.ts`

由于扫码场景前端要轮询登录状态，需要一个 in-memory 的"扫码完成"事件存储。

- [ ] **Step 1: 创建 callback 处理**

```typescript
// src/app/api/wechat/callback/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { users, sessions } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { randomBytes } from 'node:crypto'
import { consumeState, exchangeCodeForToken, fetchUserInfo } from '@/lib/wechat'

// 扫码完成事件存储（生产环境应换成 Redis）
const completedScans = new Map<string, { sessionToken: string; isNewUser: boolean; ts: number }>()

export function takeScanResult(state: string) {
  const r = completedScans.get(state)
  if (r) completedScans.delete(state)
  return r ?? null
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  if (!code || !state || !consumeState(state)) {
    return new NextResponse('invalid_state', { status: 400 })
  }
  const token = await exchangeCodeForToken(code)
  const info = await fetchUserInfo(token.access_token, token.openid)

  // upsert user
  let user = (await db.select().from(users).where(eq(users.wechatOpenid, info.openid)).limit(1))[0]
  if (!user) {
    user = (await db.insert(users).values({
      wechatOpenid: info.openid,
      wechatUnionid: info.unionid ?? null,
      nickname: info.nickname ?? null,
      avatarUrl: info.headimgurl ?? null,
    }).returning())[0]
  }

  const sessionToken = randomBytes(32).toString('hex')
  await db.insert(sessions).values({
    userId: user.id,
    token: sessionToken,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  })

  completedScans.set(state, {
    sessionToken,
    isNewUser: !user.targetExam,
    ts: Date.now(),
  })

  // 给微信回调返回友好页面（实际可重定向到一个"扫码成功"页）
  return new NextResponse(
    '<html><body style="font-family:sans-serif;text-align:center;padding:40px">扫码成功，请回到电脑端继续。</body></html>',
    { headers: { 'content-type': 'text/html; charset=utf-8' } },
  )
}
```

- [ ] **Step 2: 创建轮询接口**

```typescript
// src/app/api/wechat/poll/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { takeScanResult } from '../callback/route'

export async function GET(req: NextRequest) {
  const state = new URL(req.url).searchParams.get('state')
  if (!state) return NextResponse.json({ status: 'invalid' }, { status: 400 })
  const result = takeScanResult(state)
  if (!result) return NextResponse.json({ status: 'pending' })
  const res = NextResponse.json({ status: 'ok', isNewUser: result.isNewUser })
  res.cookies.set('session_token', result.sessionToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60,
    path: '/',
  })
  return res
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: implement wechat OAuth callback and polling endpoints"
```

---

### Task 26: WechatLoginPanel 组件 + 登录页集成

**Files:**
- Create: `src/components/auth/WechatLoginPanel.tsx`
- Modify: `src/app/(marketing)/login/page.tsx`

- [ ] **Step 1: 创建 WechatLoginPanel**

```typescript
'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

export function WechatLoginPanel() {
  const [dataUrl, setDataUrl] = useState<string | null>(null)
  const [state, setState] = useState<string | null>(null)
  const router = useRouter()
  const polling = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/wechat/qrcode')
      const data = await res.json()
      setDataUrl(data.dataUrl)
      setState(data.state)
    }
    load()
  }, [])

  useEffect(() => {
    if (!state) return
    polling.current = setInterval(async () => {
      const res = await fetch(`/api/wechat/poll?state=${state}`)
      const data = await res.json()
      if (data.status === 'ok') {
        if (polling.current) clearInterval(polling.current)
        router.push(data.isNewUser ? '/onboarding' : '/')
      }
    }, 2000)
    return () => { if (polling.current) clearInterval(polling.current) }
  }, [state, router])

  return (
    <div className="flex flex-col items-center gap-3 p-6 border rounded-lg w-72">
      <p className="text-sm text-gray-600">微信扫码登录</p>
      {dataUrl ? (
        <img src={dataUrl} alt="wechat qr" className="w-48 h-48" />
      ) : (
        <div className="w-48 h-48 bg-gray-100 animate-pulse" />
      )}
    </div>
  )
}
```

- [ ] **Step 2: 更新登录页**

```typescript
// src/app/(marketing)/login/page.tsx
import { PhoneLoginForm } from '@/components/auth/PhoneLoginForm'
import { WechatLoginPanel } from '@/components/auth/WechatLoginPanel'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-3xl font-bold">登录 / 注册</h1>
      <div className="flex flex-col md:flex-row gap-8 items-center">
        <PhoneLoginForm />
        <div className="md:border-l md:pl-8">
          <WechatLoginPanel />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: add WechatLoginPanel with QR + polling"
```

---

## Phase 5: 词典 API 迁移

### Task 27: 把 dictionary-api.mjs 迁移为 Next.js Route Handler

**Files:**
- Create: `src/app/api/dictionary/batch/route.ts`
- Delete: `server/dictionary-api.mjs`

- [ ] **Step 1: 创建 Route Handler**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { sql } from 'drizzle-orm'

const MAX_BATCH = Number(process.env.DICTIONARY_BATCH_LIMIT || 500)

function normalize(word: string) {
  return String(word || '').toLowerCase().replace(/[^a-z'-]/g, '')
}

function unique(arr: string[]) {
  const seen = new Set<string>()
  const out: string[] = []
  for (const w of arr) {
    const n = normalize(w)
    if (!n || seen.has(n)) continue
    seen.add(n)
    out.push(n)
    if (out.length >= MAX_BATCH) break
  }
  return out
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const words = unique(Array.isArray(body.words) ? body.words : [])

  if (!words.length) return NextResponse.json({ entries: {}, missing: [] })

  const result = await db.execute(sql`
    SELECT word, phonetic, translation_zh, definition_en, pos, tag, exchange, source
    FROM dictionary_entries
    WHERE word = ANY(${words}::text[])
  `)

  const entries: Record<string, unknown> = {}
  for (const row of result.rows as Array<{
    word: string
    phonetic: string | null
    translation_zh: string | null
    definition_en: string | null
    pos: string | null
    tag: string | null
    exchange: string | null
    source: string | null
  }>) {
    entries[row.word] = {
      word: row.word,
      phonetic: row.phonetic || '',
      translation: row.translation_zh || '',
      definition: row.definition_en || '',
      pos: row.pos || '',
      tag: row.tag || '',
      exchange: row.exchange || '',
      source: row.source || 'ecdict',
    }
  }

  return NextResponse.json({
    entries,
    missing: words.filter((w) => !entries[w]),
  })
}
```

- [ ] **Step 2: 删除旧 dictionary-api.mjs**

```bash
rm server/dictionary-api.mjs
rmdir server || true
```

- [ ] **Step 3: 验证调用**

Run: `npm run dev`
Run（另一终端）: `curl -X POST http://localhost:3000/api/dictionary/batch -H 'content-type: application/json' -d '{"words":["library","obsolete"]}'`
Expected: 返回 `{"entries":{"library":{...},"obsolete":{...}},"missing":[]}` JSON。

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "refactor: migrate dictionary API to Next.js Route Handler"
```

---

## Phase 6: 试卷库首页

### Task 28: 写 exam_set_key 工具

**Files:**
- Create: `src/lib/exam-set.ts`

- [ ] **Step 1: 创建工具**

```typescript
export const EXAM_TYPES = ['english_1', 'english_2'] as const
export type ExamType = (typeof EXAM_TYPES)[number]

export const SECTIONS = [
  'reading_text_1', 'reading_text_2', 'reading_text_3', 'reading_text_4',
  'cloze', 'new_question', 'translation', 'writing',
] as const
export type Section = (typeof SECTIONS)[number]

export const INTERACTIVE_SECTIONS: Section[] = [
  'reading_text_1', 'reading_text_2', 'reading_text_3', 'reading_text_4',
  'cloze', 'new_question',
]

export const READING_SECTIONS: Section[] = [
  'reading_text_1', 'reading_text_2', 'reading_text_3', 'reading_text_4',
]

export function examSetKey(year: number, examType: ExamType): string {
  return `${year}_${examType}`
}

export function parseExamSetKey(key: string): { year: number; examType: ExamType } | null {
  const m = key.match(/^(\d{4})_(english_[12])$/)
  if (!m) return null
  return { year: Number(m[1]), examType: m[2] as ExamType }
}

export function sectionLabel(section: Section): string {
  const map: Record<Section, string> = {
    reading_text_1: 'Text 1',
    reading_text_2: 'Text 2',
    reading_text_3: 'Text 3',
    reading_text_4: 'Text 4',
    cloze: '完形填空',
    new_question: '新题型',
    translation: '翻译',
    writing: '写作',
  }
  return map[section]
}
```

- [ ] **Step 2: 提交**

```bash
git add src/lib/exam-set.ts
git commit -m "feat: add exam-set helpers (types, labels, key encoding)"
```

---

### Task 29: 写 /api/papers 接口

**Files:**
- Create: `src/app/api/papers/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { papers, attemptSessions } from '@/db/schema'
import { and, desc, eq, isNull, sql } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'
import { EXAM_TYPES, ExamType } from '@/lib/exam-set'

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const examType = url.searchParams.get('exam_type') as ExamType | null
  if (!examType || !EXAM_TYPES.includes(examType)) {
    return NextResponse.json({ error: 'exam_type_required' }, { status: 400 })
  }

  const user = await getSessionUser()

  // 取官方真题（owner_user_id IS NULL）按年份倒序
  const rows = await db
    .select()
    .from(papers)
    .where(and(eq(papers.examType, examType), isNull(papers.ownerUserId), eq(papers.source, 'official')))
    .orderBy(desc(papers.year), papers.section)

  // 按年份分组
  const byYear = new Map<number, typeof rows>()
  for (const p of rows) {
    if (p.year == null) continue
    if (!byYear.has(p.year)) byYear.set(p.year, [])
    byYear.get(p.year)!.push(p)
  }

  // 取用户对每个 paper 的进度状态
  let progress: Record<string, 'untouched' | 'in_progress' | 'completed'> = {}
  if (user) {
    const sessionsRows = await db
      .select({
        paperId: attemptSessions.paperId,
        status: attemptSessions.status,
      })
      .from(attemptSessions)
      .where(eq(attemptSessions.userId, user.id))
    for (const s of sessionsRows) {
      const prev = progress[s.paperId]
      if (s.status === 'submitted') progress[s.paperId] = 'completed'
      else if (!prev || prev === 'untouched') progress[s.paperId] = 'in_progress'
    }
  }

  const data = Array.from(byYear.entries()).map(([year, paperList]) => ({
    year,
    isNew: paperList.some(
      (p) => p.publishedAt && Date.now() - p.publishedAt.getTime() < 30 * 24 * 60 * 60 * 1000,
    ),
    papers: paperList.map((p) => ({
      id: p.id,
      section: p.section,
      isInteractive: p.isInteractive,
      status: progress[p.id] || 'untouched',
    })),
  }))

  return NextResponse.json({ years: data })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: GET /api/papers returns year-grouped papers with progress"
```

---

### Task 30: 写 /api/me/last-attempt 用于"继续上次"

**Files:**
- Create: `src/app/api/me/last-attempt/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { attemptSessions, papers } from '@/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ last: null }, { status: 401 })

  const row = (await db
    .select({
      session: attemptSessions,
      paper: papers,
    })
    .from(attemptSessions)
    .innerJoin(papers, eq(papers.id, attemptSessions.paperId))
    .where(and(eq(attemptSessions.userId, user.id), eq(attemptSessions.status, 'in_progress')))
    .orderBy(desc(attemptSessions.startedAt))
    .limit(1))[0]

  if (!row) return NextResponse.json({ last: null })

  return NextResponse.json({
    last: {
      examSetKey: row.session.examSetKey,
      year: row.paper.year,
      examType: row.paper.examType,
      section: row.paper.section,
      paperId: row.paper.id,
      startedAt: row.session.startedAt,
    },
  })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: GET /api/me/last-attempt for resume card"
```

---

### Task 31: 实现 ExamTabs 组件

**Files:**
- Create: `src/components/home/ExamTabs.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { ExamType } from '@/lib/exam-set'

interface Props {
  value: ExamType
  onChange: (v: ExamType) => void
}

export function ExamTabs({ value, onChange }: Props) {
  const tabs: { v: ExamType; label: string }[] = [
    { v: 'english_1', label: '英语一' },
    { v: 'english_2', label: '英语二' },
  ]
  return (
    <div className="flex gap-2 border-b">
      {tabs.map((t) => (
        <button
          key={t.v}
          onClick={() => onChange(t.v)}
          className={`px-4 py-2 text-base ${
            value === t.v
              ? 'border-b-2 border-black font-semibold'
              : 'text-gray-500 hover:text-black'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add ExamTabs component"
```

---

### Task 32: 实现 ContinueLastCard 组件

**Files:**
- Create: `src/components/home/ContinueLastCard.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import Link from 'next/link'
import { sectionLabel, type Section } from '@/lib/exam-set'

interface Props {
  last: {
    year: number
    examType: string
    section: Section
  } | null
}

export function ContinueLastCard({ last }: Props) {
  if (!last) return null
  const examLabel = last.examType === 'english_1' ? '英语一' : '英语二'
  return (
    <Link
      href={`/reader/${last.year}/${last.examType.replace('english_', 'english-')}/${last.section}`}
      className="block rounded-xl border border-orange-200 bg-orange-50 p-4 hover:bg-orange-100"
    >
      <p className="text-sm text-orange-700">🔥 继续上次</p>
      <p className="text-lg font-semibold mt-1">
        {last.year} {examLabel} · {sectionLabel(last.section)}
      </p>
      <p className="text-xs text-orange-600 mt-1">点击恢复上次答题</p>
    </Link>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add ContinueLastCard component"
```

---

### Task 33: 实现 YearCard 组件

**Files:**
- Create: `src/components/home/YearCard.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import Link from 'next/link'
import { sectionLabel, type Section } from '@/lib/exam-set'

interface PaperItem {
  id: string
  section: Section
  isInteractive: boolean
  status: 'untouched' | 'in_progress' | 'completed'
}

interface Props {
  year: number
  examType: 'english_1' | 'english_2'
  isNew: boolean
  papers: PaperItem[]
}

const statusIcon = (s: PaperItem['status']) => ({
  untouched: '◯',
  in_progress: '•',
  completed: '✓',
}[s])

export function YearCard({ year, examType, isNew, papers }: Props) {
  const examPath = examType.replace('english_', 'english-')
  return (
    <section className="rounded-xl border bg-white p-5">
      <header className="flex items-center gap-2 mb-4">
        <h2 className="text-lg font-semibold">📚 {year} 真题</h2>
        {isNew && <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded">🆕 新</span>}
      </header>
      <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {papers.map((p) => (
          <Link
            key={p.id}
            href={`/reader/${year}/${examPath}/${p.section}`}
            className={`px-3 py-2 rounded border text-sm flex items-center gap-2 hover:bg-gray-50 ${
              !p.isInteractive ? 'text-gray-500' : ''
            }`}
          >
            <span className="text-xs">{statusIcon(p.status)}</span>
            <span>{sectionLabel(p.section)}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add YearCard component"
```

---

### Task 34: 实现 PaperLibrary 组合组件

**Files:**
- Create: `src/components/home/PaperLibrary.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { useEffect, useState } from 'react'
import { ExamTabs } from './ExamTabs'
import { ContinueLastCard } from './ContinueLastCard'
import { YearCard } from './YearCard'
import { ExamType } from '@/lib/exam-set'

interface YearGroup {
  year: number
  isNew: boolean
  papers: {
    id: string
    section: string
    isInteractive: boolean
    status: 'untouched' | 'in_progress' | 'completed'
  }[]
}

interface Props {
  defaultExam: ExamType
}

export function PaperLibrary({ defaultExam }: Props) {
  const [exam, setExam] = useState<ExamType>(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('exam_tab') as ExamType | null
      if (cached === 'english_1' || cached === 'english_2') return cached
    }
    return defaultExam
  })
  const [years, setYears] = useState<YearGroup[]>([])
  const [last, setLast] = useState<{ year: number; examType: string; section: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    localStorage.setItem('exam_tab', exam)
    setLoading(true)
    fetch(`/api/papers?exam_type=${exam}`)
      .then((r) => r.json())
      .then((data) => setYears(data.years || []))
      .finally(() => setLoading(false))
  }, [exam])

  useEffect(() => {
    fetch('/api/me/last-attempt')
      .then((r) => r.json())
      .then((d) => setLast(d.last))
      .catch(() => setLast(null))
  }, [exam])

  return (
    <div className="max-w-5xl mx-auto p-6 flex flex-col gap-6">
      <ExamTabs value={exam} onChange={setExam} />
      <ContinueLastCard last={last as never} />
      {loading ? (
        <p className="text-gray-500">加载中…</p>
      ) : years.length === 0 ? (
        <p className="text-gray-500">暂无该科目的真题数据</p>
      ) : (
        years.map((y) => (
          <YearCard
            key={y.year}
            year={y.year}
            examType={exam}
            isNew={y.isNew}
            papers={y.papers as never}
          />
        ))
      )}
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add PaperLibrary composite with tab + resume + years"
```

---

### Task 35: 实现试卷库首页

**Files:**
- Create: `src/app/(app)/page.tsx`

- [ ] **Step 1: 创建首页**

```typescript
import { redirect } from 'next/navigation'
import { getSessionUser } from '@/lib/session'
import { PaperLibrary } from '@/components/home/PaperLibrary'
import type { ExamType } from '@/lib/exam-set'

export default async function PaperLibraryPage() {
  const user = await getSessionUser()
  if (!user) redirect('/login')
  if (!user.targetExam) redirect('/onboarding')

  return <PaperLibrary defaultExam={user.targetExam as ExamType} />
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: add paper library home page"
```

---

### Task 36: 种几条官方真题占位数据用于端到端验证

**Files:**
- Create: `scripts/seed-official-papers.mjs`

- [ ] **Step 1: 创建脚本**

```javascript
import 'dotenv/config'
import pg from 'pg'

const { Pool } = pg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const SECTIONS = [
  ['reading_text_1', true],
  ['reading_text_2', true],
  ['reading_text_3', true],
  ['reading_text_4', true],
  ['cloze', true],
  ['new_question', true],
  ['translation', false],
  ['writing', false],
]

async function seedYearExam(year, examType) {
  for (const [section, interactive] of SECTIONS) {
    await pool.query(
      `INSERT INTO papers (source, title, year, exam_type, section, parse_status, parse_method, is_interactive, published_at)
       VALUES ('official', $1, $2, $3, $4, 'ready', 'manual_seed', $5, $6)`,
      [
        `${year} ${examType} ${section}`,
        year,
        examType,
        section,
        interactive,
        new Date(`${year}-12-22`),
      ],
    )
  }
}

async function main() {
  // 先清空 official 数据避免重复
  await pool.query("DELETE FROM papers WHERE source='official'")
  for (const year of [2024, 2023, 2022, 2021, 2020]) {
    for (const examType of ['english_1', 'english_2']) {
      await seedYearExam(year, examType)
    }
  }
  console.log('seeded')
  await pool.end()
}

main().catch((err) => { console.error(err); process.exit(1) })
```

- [ ] **Step 2: 运行 seed**

Run: `node scripts/seed-official-papers.mjs`
Expected: 控制台显示 `seeded`，Neon 中 `papers` 表有 5 × 2 × 8 = 80 行 official 记录。

- [ ] **Step 3: 提交**

```bash
git add scripts/seed-official-papers.mjs
git commit -m "feat: add official papers seed script (5 years × 2 exams × 8 sections)"
```

---

### Task 37: 浏览器端到端验证试卷库首页

**Files:**
- 无

- [ ] **Step 1: 启动 dev**

Run: `npm run dev`

- [ ] **Step 2: 完整流程测试**

1. 访问 `http://localhost:3000` → 重定向到 `/login`
2. 输入手机号 + 短信码登录 → 重定向 `/onboarding`
3. 选"英语一" → 重定向 `/`
4. 看到 PaperLibrary：英语一 Tab 高亮，5 年大卡片，每年 8 个 section 按钮
5. 切换到英语二 Tab → 列表无刷新换成英语二数据
6. 刷新页面 → Tab 仍在英语二（localStorage 起作用）

按 Ctrl+C 停止。

- [ ] **Step 3: 提交验证报告（仅 commit 信息）**

```bash
git commit --allow-empty -m "chore: verify paper library e2e flow works in browser"
```

---

## Phase 7: 迁移阅读器路由（最小可用）

### Task 38: 迁移阅读器入口到新路由

**Files:**
- Create: `src/app/(app)/reader/[year]/[exam]/[section]/page.tsx`
- Modify: `src/components/reader/*.tsx`（import 路径调整）

- [ ] **Step 1: 检查现有 reader 组件的 import 是否需要调整**

Run: `grep -l "from '@/components/" src/components/reader/*.tsx`
若有引用 `@/components/CommandBar` 这样的旧路径需要改成 `@/components/reader/CommandBar`。

- [ ] **Step 2: 创建路由页面（沿用既有 App.tsx 逻辑，先用 SAMPLE_DATA fallback）**

```typescript
'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { SAMPLE_DATA } from '@/data/sample-data'
import { useTimer } from '@/hooks/use-timer'
import { fetchDictionaryBatch, lookupDictionaryWord } from '@/lib/dictionary'
import type { DictionaryResult } from '@/lib/dictionary'
import { extractPassageWords, normalizeDictionaryWord } from '@/lib/passage-words'
import { CommandBar } from '@/components/reader/CommandBar'
import { ReadingSurface } from '@/components/reader/ReadingSurface'
import { BottomAnswerBar } from '@/components/reader/BottomAnswerBar'
import { ResultsDialog } from '@/components/reader/ResultsDialog'
import { Popover, PopoverWord, PopoverPhonetic } from '@/components/ui/popover'

export default function ReaderPage() {
  const params = useParams<{ year: string; exam: string; section: string }>()
  // V1 占位：暂时全部用 SAMPLE_DATA[0]，M2 才接真实试卷数据
  const [mode, setMode] = useState<'practice' | 'exam'>('practice')
  const [currentPassage] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [highlightMode, setHighlightMode] = useState<string | null>(null)
  const [highlights, setHighlights] = useState<Record<string, string>>({})
  const [dictResult, setDictResult] = useState<DictionaryResult | null>(null)
  const [dictRect, setDictRect] = useState<DOMRect | null>(null)
  const [showResults, setShowResults] = useState(false)
  const [zoom, setZoom] = useState(1)
  const lookupRequest = useRef(0)
  const dictionaryCache = useRef(new Map<string, DictionaryResult>())
  const pendingWordRequests = useRef(new Map<string, Promise<DictionaryResult>>())
  const containerRef = useRef<HTMLDivElement>(null)
  const timer = useTimer()

  const handleAnswer = useCallback((qid: number, letter: string) => {
    setAnswers((p) => ({ ...p, [qid]: letter }))
  }, [])

  const handleHighlight = useCallback((key: string, cls: string) => {
    setHighlights((p) => {
      const next = { ...p }
      if (next[key]) delete next[key]; else next[key] = cls
      return next
    })
  }, [])

  const handleClearHighlights = useCallback(() => setHighlights({}), [])

  useEffect(() => {
    const passage = SAMPLE_DATA[currentPassage]
    const words = extractPassageWords(passage).filter((w) => !dictionaryCache.current.has(w))
    if (!words.length) return
    let cancelled = false
    void fetchDictionaryBatch(words).then((entries) => {
      if (cancelled) return
      for (const [w, r] of Object.entries(entries)) dictionaryCache.current.set(w, r)
    }).catch(() => {})
    return () => { cancelled = true }
  }, [currentPassage])

  const handleWordClick = useCallback((word: string, rect: DOMRect) => {
    const normalized = normalizeDictionaryWord(word)
    if (!normalized) return
    const id = lookupRequest.current + 1
    lookupRequest.current = id
    setDictRect(rect)
    const cached = dictionaryCache.current.get(normalized)
    if (cached) { setDictResult(cached); return }
    setDictResult({ word: normalized, phonetic: '', meanings: [], source: 'ecdict', status: 'loading' })
    let p = pendingWordRequests.current.get(normalized)
    if (!p) {
      p = lookupDictionaryWord(normalized)
      pendingWordRequests.current.set(normalized, p)
    }
    void p.then((r) => {
      dictionaryCache.current.set(normalized, r)
      pendingWordRequests.current.delete(normalized)
      if (lookupRequest.current === id) setDictResult(r)
    }).catch(() => {
      pendingWordRequests.current.delete(normalized)
      if (lookupRequest.current === id) {
        setDictResult({ word: normalized, phonetic: '', meanings: [], source: 'local', status: 'error' })
      }
    })
  }, [])

  useEffect(() => {
    if (!dictResult) return
    const h = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (!t.closest('[data-word]') && !t.closest('[data-popover]')) setDictResult(null)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [dictResult])

  const popoverX = dictRect ? Math.min(dictRect.left, window.innerWidth - 300) : 0
  const popoverY = dictRect ? dictRect.bottom + 8 : 0

  return (
    <div className={mode === 'exam' ? 'exam-mode' : 'practice-mode'}>
      <CommandBar
        mode={mode}
        onModeChange={setMode}
        highlightMode={highlightMode}
        onHighlightChange={setHighlightMode}
        onClearHighlights={handleClearHighlights}
        timer={timer}
        passages={SAMPLE_DATA}
        currentPassage={currentPassage}
        onSelectPassage={() => {}}
        zoom={zoom}
        onZoomChange={setZoom}
      />
      <div className="h-[calc(100dvh-var(--cmd-h))] mt-[var(--cmd-h)] overflow-hidden flex flex-col">
        <ReadingSurface
          passage={SAMPLE_DATA[currentPassage]}
          passageIdx={currentPassage}
          mode={mode}
          answers={answers}
          onAnswer={handleAnswer}
          onWordClick={handleWordClick}
          highlightMode={highlightMode}
          highlights={highlights}
          onHighlight={handleHighlight}
          containerRef={containerRef}
          zoom={zoom}
        />
      </div>
      <BottomAnswerBar
        questions={SAMPLE_DATA[currentPassage].questions}
        answers={answers}
        onSubmit={() => setShowResults(true)}
      />
      <div data-popover>
        <Popover visible={!!dictResult} x={popoverX} y={popoverY}>
          {dictResult && (
            <>
              <div className="flex items-baseline gap-2 mb-2">
                <PopoverWord>{dictResult.word}</PopoverWord>
                {dictResult.phonetic && <PopoverPhonetic>{dictResult.phonetic}</PopoverPhonetic>}
              </div>
              {dictResult.status === 'loading' && <div className="text-[0.78rem] text-ink-muted">查询中...</div>}
              {dictResult.meanings.map((m, i) => (
                <div key={i} className="mb-2 last:mb-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[0.72rem] font-bold text-accent font-sans min-w-[32px]">{m.posLabel}</span>
                    {m.translation && <span className="text-[0.82rem] font-bold text-ink">{m.translation}</span>}
                  </div>
                  {m.usage && <div className="text-[0.72rem] text-ink-muted mt-0.5 pl-8">{m.usage}</div>}
                </div>
              ))}
              {dictResult.status === 'success' && dictResult.meanings.length === 0 && (
                <div className="text-[0.78rem] text-ink-muted">未找到释义</div>
              )}
              {dictResult.status === 'error' && (
                <div className="text-[0.78rem] text-ink-muted">查询失败，请重试</div>
              )}
            </>
          )}
        </Popover>
      </div>
      <ResultsDialog open={showResults} onOpenChange={setShowResults} passages={SAMPLE_DATA} answers={answers} />
    </div>
  )
}
```

- [ ] **Step 2: 端到端访问 reader 路由**

Run: `npm run dev`
访问 `http://localhost:3000/reader/2024/english-1/reading_text_1`
Expected: 看到既有阅读器界面（仍是 SAMPLE_DATA 内容），点单词能查词，答题能用。

按 Ctrl+C 停止。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: migrate reader to /reader/[year]/[exam]/[section] route (uses SAMPLE_DATA fallback)"
```

---

### Task 39: 删除旧入口和备份文件

**Files:**
- Delete: `src/App.vite-backup.tsx`
- Delete: `src/App.tsx`

- [ ] **Step 1: 删除两个旧入口**

```bash
rm src/App.tsx src/App.vite-backup.tsx
```

- [ ] **Step 2: 跑 lint 和 build 验证一切干净**

Run: `npm run lint`
Expected: 0 errors。

Run: `npm run build`
Expected: 编译成功，输出 `.next/` 目录。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "chore: remove old Vite entries; Next.js build passes"
```

---

## Phase 8: 收尾

### Task 40: 更新 README

**Files:**
- Modify: `README.md`

- [ ] **Step 1: 把"运行方式"和"项目结构"部分更新为 Next.js 单进程**

替换 `## 运行方式` 整节为：

```markdown
## 运行方式

第一次运行：

\`\`\`bash
npm install
\`\`\`

开发时只需单进程：

\`\`\`bash
npm run dev
\`\`\`

然后打开 http://localhost:3000

## 环境变量

复制 `.env.example` 为 `.env.local`，按文件内的注释填好 Neon、阿里云、微信开放平台的配置。
```

把"项目结构"部分按本 plan 的 File Structure 章节更新。

- [ ] **Step 2: 提交**

```bash
git add README.md
git commit -m "docs: update README for Next.js single-process dev workflow"
```

---

### Task 41: 合并到 main

**Files:**
- 无

- [ ] **Step 1: 切回 main 并合并 m1 分支**

```bash
git checkout main
git merge m1-foundation --no-ff -m "feat(m1): foundation - Next.js migration, schema, auth, paper library"
```

- [ ] **Step 2: 删除分支**

```bash
git branch -d m1-foundation
```

---

## 验收 Checklist

- [ ] 用 `npm run dev` 单进程能跑前后端
- [ ] 未登录访问 `/` 自动跳 `/login`
- [ ] 手机号 + 短信能注册和登录
- [ ] 微信扫码登录在 PC 端能用（需真机扫码测）
- [ ] 新用户登录后能选英语一/二
- [ ] 试卷库首页显示种子数据（5 年 × 8 section）
- [ ] Tab 切换换数据无刷新
- [ ] 点试卷格能进 `/reader/[year]/[exam]/[section]`
- [ ] 阅读器内能查词、能答题、能交卷看结果
- [ ] `npm run build` 通过
- [ ] `npm run lint` 通过
