# M3 Membership UI Shell + AI + Checkin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **V1 重要变更**：用户暂无企业资质办理微信支付商户号。**V1 不接入真实微信支付**，所有付费功能改为 UI 壳：定价页可看、按钮可点，但点击付费/解锁会员功能时弹"付费功能开发中，敬请期待"。代码框架、数据库表、API 路由全部建好，等微信支付商户号到位后只需打开 `ENABLE_PAID_TIER=true` 即可启用。

**Goal:** 搭建会员体系的完整 UI 壳（定价页、会员中心、付费触发提示），实现 DeepSeek AI 洗稿（V1 占位）、段落翻译（V1 占位）、查词深度信息（V1 占位），构建完整的学习打卡循环（设置、自动触发判定、顶栏图标、打卡中心页、分享卡片、多挑战并行）。打卡完全免费。

**Architecture:** 会员校验作为 server-side helper（V1 永远返回 free），所有"会员独享"功能的按钮触发统一的 `付费功能开发中` 提示组件。AI 洗稿、段落翻译、深度查词的服务端实现先**不写真实 DeepSeek 调用**，直接返回 `feature_not_available_in_v1`（避免 V1 内 DeepSeek 费用爆掉）。打卡功能全员免费、完整实现。

**Tech Stack:** ~~微信支付 v3~~（V2）, ~~DeepSeek API~~（V2 启用真实调用）, date-fns 时区处理, html-to-image (打卡分享卡片), Drizzle ORM

**前置**：M1 + M2 已合并，所有 13 张表 + papers/questions/attempts 数据流通畅。

---

## File Structure

```text
exam-reader-prototype/
├── src/
│   ├── app/
│   │   ├── (marketing)/
│   │   │   └── pricing/page.tsx                (新，定价页)
│   │   ├── (app)/
│   │   │   ├── membership/page.tsx             (新，会员中心)
│   │   │   ├── checkin/page.tsx                (新，打卡中心)
│   │   │   └── reader/[year]/[exam]/[section]/page.tsx (改造，加段落翻译/查词深度)
│   │   └── api/
│   │       ├── membership/order/route.ts       (新，创建订单)
│   │       ├── membership/status/route.ts      (新，会员状态)
│   │       ├── webhook/wechat-pay/route.ts     (新，支付回调)
│   │       ├── parse/[paperId]/polish/route.ts (新，AI 洗稿)
│   │       ├── dictionary/word/route.ts        (新，含会员深度信息)
│   │       ├── translate/paragraph/route.ts    (新，段落翻译)
│   │       ├── checkin/settings/route.ts       (新，CRUD 挑战设置)
│   │       ├── checkin/today/route.ts          (新，今日聚合状态)
│   │       └── checkin/history/route.ts        (新，历史日历)
│   │
│   ├── components/
│   │   ├── membership/
│   │   │   ├── PricingCard.tsx                 (新)
│   │   │   ├── WechatPayDialog.tsx             (新，二维码 + 轮询)
│   │   │   └── UpgradePrompt.tsx               (新，触发付费时小弹窗)
│   │   ├── reader/
│   │   │   ├── ParagraphTranslate.tsx          (新)
│   │   │   └── DictPanelDeep.tsx               (新，会员深度信息)
│   │   ├── checkin/
│   │   │   ├── CheckinIcon.tsx                 (新，顶栏图标)
│   │   │   ├── CheckinSettingsForm.tsx         (新)
│   │   │   ├── CalendarHeatmap.tsx             (新)
│   │   │   ├── ChallengeList.tsx               (新，多挑战)
│   │   │   ├── ShareCard.tsx                   (新，分享卡片)
│   │   │   └── UnpaidPrompt.tsx                (新，未打卡气泡)
│   │   └── upload/
│   │       └── PolishButton.tsx                (新，AI 洗稿按钮)
│   │
│   ├── lib/
│   │   ├── membership.ts                       (新，server-side 会员校验)
│   │   ├── wechat-pay.ts                       (新，支付 SDK 封装)
│   │   ├── ai.ts                               (新，DeepSeek 封装)
│   │   ├── checkin.ts                          (新，打卡判定逻辑)
│   │   └── date.ts                             (新，时区/日期工具)
│   │
│   └── (其余沿用 M1/M2)
│
└── package.json
```

---

## Phase 1: 会员校验基础设施（V1 仅占位）

### Task 1: server-side 会员校验工具（V1 永远返回 free）

**Files:**
- Create: `src/lib/membership.ts`

- [ ] **Step 1: 创建分支**

```bash
git checkout -b m3-membership-ai-checkin
```

- [ ] **Step 2: 创建 membership.ts**

```typescript
import { db } from '@/db/client'
import { memberships } from '@/db/schema'
import { eq } from 'drizzle-orm'

export type Tier = 'free' | 'monthly' | 'yearly'

// V1 全局开关：未配置 ENABLE_PAID_TIER=true 时所有用户都视为 free
// 等微信支付商户号到位后只需在 .env.local 设 ENABLE_PAID_TIER=true 即启用真实付费判定
const PAID_ENABLED = process.env.ENABLE_PAID_TIER === 'true'

export async function getMembership(userId: string): Promise<{
  tier: Tier
  isMember: boolean
  expiresAt: Date | null
}> {
  if (!PAID_ENABLED) {
    return { tier: 'free', isMember: false, expiresAt: null }
  }
  const m = (await db.select().from(memberships).where(eq(memberships.userId, userId)).limit(1))[0]
  if (!m) return { tier: 'free', isMember: false, expiresAt: null }
  const expired = m.expiresAt && m.expiresAt < new Date()
  const tier = (expired ? 'free' : m.tier) as Tier
  return { tier, isMember: tier !== 'free', expiresAt: m.expiresAt ?? null }
}

export async function requireMember(userId: string): Promise<void> {
  const m = await getMembership(userId)
  if (!m.isMember) throw new Error('member_required')
}
```

- [ ] **Step 3: 提交**

```bash
git add src/lib/membership.ts
git commit -m "feat: server-side membership check helper"
```

---

### Task 2: GET /api/membership/status

**Files:**
- Create: `src/app/api/membership/status/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session'
import { getMembership } from '@/lib/membership'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ tier: 'free', isMember: false, expiresAt: null }, { status: 401 })
  const m = await getMembership(user.id)
  return NextResponse.json(m)
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: GET /api/membership/status"
```

---

## Phase 2: 微信支付订单（V1 跳过，留待 V2 启用）

> **V1 状态：跳过 Task 3-6**（微信支付 SDK、订单创建、webhook 回调、扫码弹窗），直接进入 Task 7（定价页 UI 壳）和 Task 8（会员中心 UI 壳）。
>
> Task 7 和 Task 8 改为：
> - 定价页 UI 完整展示，但"立即开通"按钮点击触发 `FeatureNotReadyDialog`（在 Task 11 创建的统一组件），文案 "付费功能开发中，敬请期待"
> - 会员中心仅展示当前 tier = free，不显示"到期时间"等付费相关字段
>
> Task 3-6 的代码定义保留作为 V2 启用时参考。Codex 跑到 Phase 2 直接进入 Task 7，并把 PricingCard 的 buy 函数改为弹 FeatureNotReadyDialog。

### Task 3: 微信支付 SDK 封装

**Files:**
- Create: `src/lib/wechat-pay.ts`
- Modify: `package.json`（加 `wechatpay-axios-plugin` 或自实现 v3 签名）

- [ ] **Step 1: 安装库**

```bash
npm install wechatpay-axios-plugin
```

- [ ] **Step 2: 创建 wechat-pay.ts**

```typescript
import axios from 'axios'
import { Wechatpay } from 'wechatpay-axios-plugin'
import fs from 'node:fs'

let client: ReturnType<typeof Wechatpay> | null = null

function getClient() {
  if (client) return client
  const {
    WECHAT_PAY_MCH_ID,
    WECHAT_PAY_API_V3_KEY,
    WECHAT_PAY_PRIVATE_KEY_PATH,
    WECHAT_PAY_CERT_SERIAL,
    WECHAT_PAY_PLATFORM_CERT_PATH,
  } = process.env

  if (!WECHAT_PAY_MCH_ID || !WECHAT_PAY_API_V3_KEY) throw new Error('Wechat Pay creds missing')

  client = new Wechatpay({
    mchid: WECHAT_PAY_MCH_ID,
    serial: WECHAT_PAY_CERT_SERIAL!,
    privateKey: fs.readFileSync(WECHAT_PAY_PRIVATE_KEY_PATH!),
    certs: {
      [WECHAT_PAY_CERT_SERIAL!]: fs.readFileSync(WECHAT_PAY_PLATFORM_CERT_PATH!),
    },
  })
  return client
}

export interface CreateOrderArgs {
  outTradeNo: string
  description: string
  amountCents: number
  notifyUrl: string
}

export async function createNativeOrder(args: CreateOrderArgs): Promise<{ codeUrl: string }> {
  const c = getClient()
  const resp = await c.v3.pay.transactions.native.post({
    appid: process.env.WECHAT_APP_ID,
    mchid: process.env.WECHAT_PAY_MCH_ID,
    description: args.description,
    out_trade_no: args.outTradeNo,
    notify_url: args.notifyUrl,
    amount: { total: args.amountCents, currency: 'CNY' },
  })
  return { codeUrl: (resp.data as { code_url: string }).code_url }
}
```

- [ ] **Step 3: 更新 .env.example**

```text
# 微信支付 v3 Native
WECHAT_PAY_MCH_ID="<商户号>"
WECHAT_PAY_API_V3_KEY="<APIv3 密钥>"
WECHAT_PAY_CERT_SERIAL="<证书序列号>"
WECHAT_PAY_PRIVATE_KEY_PATH="./secrets/wechat-pay-private.pem"
WECHAT_PAY_PLATFORM_CERT_PATH="./secrets/wechat-pay-platform.pem"
WECHAT_PAY_NOTIFY_URL="https://yourdomain.com/api/webhook/wechat-pay"
```

并把 `secrets/` 加到 `.gitignore`：

```bash
echo "secrets/" >> .gitignore
mkdir -p secrets
echo "Place wechat-pay private and platform certs here" > secrets/README.md
```

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: Wechat Pay v3 Native client + env scaffolding"
```

---

### Task 4: POST /api/membership/order

**Files:**
- Create: `src/app/api/membership/order/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { orders } from '@/db/schema'
import { getSessionUser } from '@/lib/session'
import { createNativeOrder } from '@/lib/wechat-pay'

const PRICING: Record<string, number> = {
  monthly: 1990,  // ¥19.9
  yearly: 9900,   // ¥99
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const { tier } = await req.json() as { tier: 'monthly' | 'yearly' }
  const amount = PRICING[tier]
  if (!amount) return NextResponse.json({ error: 'invalid_tier' }, { status: 400 })

  const orderRow = (await db.insert(orders).values({
    userId: user.id,
    amountCents: amount,
    tier,
    status: 'pending',
  }).returning())[0]

  const { codeUrl } = await createNativeOrder({
    outTradeNo: orderRow.id,
    description: `考研英语阅读器 - ${tier === 'monthly' ? '月度会员' : '年度会员'}`,
    amountCents: amount,
    notifyUrl: process.env.WECHAT_PAY_NOTIFY_URL!,
  })

  return NextResponse.json({ orderId: orderRow.id, codeUrl })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: POST /api/membership/order creates pending order + wx native qr"
```

---

### Task 5: 微信支付 webhook 回调

**Files:**
- Create: `src/app/api/webhook/wechat-pay/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { orders, memberships } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import crypto from 'node:crypto'
import fs from 'node:fs'

function verifySignature(req: NextRequest, body: string): boolean {
  // 微信支付 v3 签名校验：
  // 1. 拼接 timestamp + nonce + body
  // 2. 用平台证书公钥 verify HTTP 头中的 Wechatpay-Signature (Base64)
  const timestamp = req.headers.get('Wechatpay-Timestamp')
  const nonce = req.headers.get('Wechatpay-Nonce')
  const signature = req.headers.get('Wechatpay-Signature')
  if (!timestamp || !nonce || !signature) return false

  const message = `${timestamp}\n${nonce}\n${body}\n`
  const platformCert = fs.readFileSync(process.env.WECHAT_PAY_PLATFORM_CERT_PATH!, 'utf8')

  const verifier = crypto.createVerify('RSA-SHA256')
  verifier.update(message)
  return verifier.verify(platformCert, signature, 'base64')
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  if (!verifySignature(req, body)) return NextResponse.json({ code: 'FAIL', message: 'sig_invalid' }, { status: 401 })

  const parsed = JSON.parse(body) as {
    resource: { ciphertext: string; nonce: string; associated_data: string }
  }

  // 解密 resource.ciphertext (AEAD_AES_256_GCM)
  const key = Buffer.from(process.env.WECHAT_PAY_API_V3_KEY!, 'utf8')
  const cipherBuf = Buffer.from(parsed.resource.ciphertext, 'base64')
  const authTag = cipherBuf.subarray(cipherBuf.length - 16)
  const data = cipherBuf.subarray(0, cipherBuf.length - 16)
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(parsed.resource.nonce))
  decipher.setAAD(Buffer.from(parsed.resource.associated_data))
  decipher.setAuthTag(authTag)
  const plain = decipher.update(data) + decipher.final('utf8')
  const notice = JSON.parse(plain as string) as {
    out_trade_no: string
    transaction_id: string
    trade_state: string
  }

  if (notice.trade_state !== 'SUCCESS') {
    return NextResponse.json({ code: 'SUCCESS' })  // 忽略非成功事件
  }

  const order = (await db.select().from(orders).where(eq(orders.id, notice.out_trade_no)).limit(1))[0]
  if (!order) return NextResponse.json({ code: 'SUCCESS' })  // 不认识的订单也回 200 避免重试

  if (order.status === 'paid') return NextResponse.json({ code: 'SUCCESS' })

  await db.update(orders).set({
    status: 'paid',
    wechatTransactionId: notice.transaction_id,
    paidAt: new Date(),
  }).where(eq(orders.id, order.id))

  // upsert membership
  const expiresMs = order.tier === 'yearly' ? 365 * 24 * 60 * 60 * 1000 : 30 * 24 * 60 * 60 * 1000
  await db.execute(sql`
    INSERT INTO memberships (user_id, tier, expires_at, auto_renew)
    VALUES (${order.userId}, ${order.tier}, ${new Date(Date.now() + expiresMs)}, false)
    ON CONFLICT (user_id) DO UPDATE SET
      tier = EXCLUDED.tier,
      expires_at = GREATEST(memberships.expires_at, EXCLUDED.expires_at)
  `)

  return NextResponse.json({ code: 'SUCCESS' })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: wechat-pay webhook decrypts resource and upserts membership"
```

---

### Task 6: WechatPayDialog 组件 + GET /api/membership/orders/[id]

**Files:**
- Create: `src/app/api/membership/orders/[id]/route.ts`
- Create: `src/components/membership/WechatPayDialog.tsx`

- [ ] **Step 1: 创建订单查询接口**

```typescript
// src/app/api/membership/orders/[id]/route.ts
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { orders } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const { id } = await params
  const row = (await db.select().from(orders).where(eq(orders.id, id)).limit(1))[0]
  if (!row || row.userId !== user.id) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  return NextResponse.json({ status: row.status, paidAt: row.paidAt })
}
```

- [ ] **Step 2: 创建支付二维码弹窗**

```typescript
// src/components/membership/WechatPayDialog.tsx
'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

interface Props {
  orderId: string
  codeUrl: string
  onPaid: () => void
  onClose: () => void
}

export function WechatPayDialog({ orderId, codeUrl, onPaid, onClose }: Props) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)

  useEffect(() => {
    QRCode.toDataURL(codeUrl, { width: 240 }).then(setQrDataUrl)
  }, [codeUrl])

  useEffect(() => {
    const t = setInterval(async () => {
      const r = await fetch(`/api/membership/orders/${orderId}`)
      const d = await r.json()
      if (d.status === 'paid') {
        clearInterval(t)
        onPaid()
      }
    }, 2000)
    return () => clearInterval(t)
  }, [orderId, onPaid])

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-8 w-80 text-center">
        <p className="font-semibold text-lg mb-4">微信扫码支付</p>
        {qrDataUrl ? <img src={qrDataUrl} alt="pay" className="mx-auto mb-4" /> : <div className="h-60 bg-gray-100 animate-pulse" />}
        <p className="text-xs text-gray-500 mb-4">支付成功后会自动开通会员</p>
        <button onClick={onClose} className="text-sm text-gray-500 hover:underline">取消</button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: WechatPayDialog with QR + polling for paid status"
```

---

### Task 7: PricingCard 组件 + 定价页（V1 UI 壳）

**Files:**
- Create: `src/components/membership/PricingCard.tsx`
- Create: `src/components/membership/FeatureNotReadyDialog.tsx`
- Create: `src/app/(marketing)/pricing/page.tsx`

- [ ] **Step 1: 创建 FeatureNotReadyDialog（V1 全站统一的"暂未开放"提示）**

```typescript
// src/components/membership/FeatureNotReadyDialog.tsx
'use client'

interface Props {
  feature: string
  onClose: () => void
}

export function FeatureNotReadyDialog({ feature, onClose }: Props) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl p-6 w-80 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-lg font-semibold mb-2">付费功能开发中</p>
        <p className="text-sm text-gray-600 mb-4">
          {feature}<br />敬请期待
        </p>
        <button onClick={onClose} className="px-4 py-1 text-sm bg-black text-white rounded">
          知道了
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 创建 PricingCard（V1 不接微信支付，点击弹 FeatureNotReadyDialog）**

```typescript
'use client'

import { useState } from 'react'
import { FeatureNotReadyDialog } from './FeatureNotReadyDialog'

interface Props {
  tier: 'monthly' | 'yearly'
  price: string
  features: string[]
  highlight?: boolean
}

export function PricingCard({ tier, price, features, highlight }: Props) {
  const [showDialog, setShowDialog] = useState(false)

  return (
    <div className={`border rounded-xl p-6 flex flex-col gap-3 ${highlight ? 'border-black shadow-lg' : ''}`}>
      <h3 className="text-xl font-semibold">{tier === 'monthly' ? '月度会员' : '年度会员'}</h3>
      <p className="text-3xl font-bold">{price}</p>
      <ul className="flex-1 text-sm text-gray-600 space-y-1">
        {features.map((f) => <li key={f}>• {f}</li>)}
      </ul>
      <button
        onClick={() => setShowDialog(true)}
        className="bg-black text-white py-2 rounded-md hover:bg-gray-800"
      >
        立即开通
      </button>
      {showDialog && (
        <FeatureNotReadyDialog
          feature={tier === 'monthly' ? '月度会员订阅' : '年度会员订阅'}
          onClose={() => setShowDialog(false)}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 2: 创建定价页**

```typescript
// src/app/(marketing)/pricing/page.tsx
import { PricingCard } from '@/components/membership/PricingCard'

const FEATURES = [
  'AI 洗稿（让杂乱上传变规整）',
  '段落级翻译（点段看译文）',
  '查词深度信息（例句、词根、本义）',
  '生词本/答题记录云同步',
  '多设备访问',
  '数据导出',
  '无限上传配额',
]

export default function PricingPage() {
  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-2 text-center">会员订阅</h1>
      <p className="text-gray-500 text-center mb-8">解锁全部学习增强能力</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <PricingCard tier="monthly" price="¥19.9 / 月" features={FEATURES} />
        <PricingCard tier="yearly" price="¥99 / 年" features={[...FEATURES, '年付立省 ¥139']} highlight />
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: pricing page with PricingCard + WechatPayDialog flow"
```

---

### Task 8: 会员中心页

**Files:**
- Create: `src/app/(app)/membership/page.tsx`

- [ ] **Step 1: 创建会员中心**

```typescript
import { getSessionUser } from '@/lib/session'
import { getMembership } from '@/lib/membership'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function MembershipPage() {
  const user = await getSessionUser()
  if (!user) redirect('/login')
  const m = await getMembership(user.id)
  return (
    <div className="max-w-2xl mx-auto p-6 flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">会员中心</h1>
      {m.isMember ? (
        <div className="border rounded-xl p-5">
          <p className="text-sm text-gray-500">当前等级</p>
          <p className="text-2xl font-bold">{m.tier === 'monthly' ? '月度会员' : '年度会员'}</p>
          <p className="text-sm text-gray-500 mt-3">
            到期时间：{m.expiresAt?.toLocaleDateString('zh-CN')}
          </p>
        </div>
      ) : (
        <div className="border rounded-xl p-5">
          <p className="text-gray-600 mb-3">还不是会员</p>
          <Link href="/pricing" className="bg-black text-white px-4 py-2 rounded">查看定价</Link>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: /membership shows tier + expiry"
```

---

## Phase 3: AI 洗稿（V1 UI 壳，不接入真实 DeepSeek 调用）

> **V1 状态：跳过 Task 9 (DeepSeek 封装) 和 Task 10 (polish API 真实实现)**。
> 直接做 Task 11（PolishButton UI 组件），按钮点击触发 FeatureNotReadyDialog。
> Codex 跑到 Phase 3 直接进入 Task 11，跳过 Task 9-10。

### Task 9: DeepSeek 封装（V2 启用，V1 跳过）

**Files:**
- Create: `src/lib/ai.ts`

- [ ] **Step 1: 创建 ai.ts**

```typescript
export interface AiPolishResult {
  passage: string
  questions: {
    number: number
    stem: string
    options: Record<string, string>
  }[]
}

export async function polishWithDeepSeek(rawText: string): Promise<AiPolishResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) throw new Error('DEEPSEEK_API_KEY missing')

  const prompt = `请把下面这段文本整理成考研英语阅读题的结构。
返回 JSON 格式如下：
{
  "passage": "原文段落（合并空行，保持段落语义）",
  "questions": [
    { "number": 1, "stem": "题干", "options": { "A": "...", "B": "...", "C": "...", "D": "..." } }
  ]
}
不要解释，直接返回 JSON。
原始文本：
${rawText.slice(0, 30000)}`

  const r = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: 'You are a precise document structurer. Return only valid JSON.' },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0,
    }),
  })

  if (!r.ok) throw new Error(`DeepSeek error: ${r.status}`)
  const data = await r.json() as { choices: { message: { content: string } }[] }
  const content = data.choices[0].message.content
  return JSON.parse(content) as AiPolishResult
}
```

- [ ] **Step 2: 更新 .env.example**

```text
# DeepSeek
DEEPSEEK_API_KEY="<deepseek api key>"
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: DeepSeek polish wrapper with JSON response format"
```

---

### Task 10: POST /api/parse/[paperId]/polish

**Files:**
- Create: `src/app/api/parse/[paperId]/polish/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { papers, questions } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'
import { getMembership } from '@/lib/membership'
import { polishWithDeepSeek } from '@/lib/ai'
import { extractTextFromOssKey } from '@/lib/parser/extract-text'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ paperId: string }> }) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })

  const m = await getMembership(user.id)
  if (!m.isMember) return NextResponse.json({ error: 'member_required' }, { status: 402 })

  const { paperId } = await params
  const paper = (await db.select().from(papers).where(eq(papers.id, paperId)).limit(1))[0]
  if (!paper || paper.ownerUserId !== user.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  if (!paper.originalFileUrl) return NextResponse.json({ error: 'no_file' }, { status: 400 })

  const { text } = await extractTextFromOssKey(paper.originalFileUrl)
  const polished = await polishWithDeepSeek(text)

  await db.update(papers).set({
    parsedData: { passage: polished.passage },
    parseMethod: 'ai_polished',
    parseStatus: 'ready',
    updatedAt: new Date(),
  }).where(eq(papers.id, paperId))

  await db.delete(questions).where(eq(questions.paperId, paperId))
  if (polished.questions.length) {
    await db.insert(questions).values(
      polished.questions.map((q) => ({
        paperId,
        questionNumber: q.number,
        questionType: 'single_choice' as const,
        stem: q.stem,
        options: q.options,
        correctAnswer: null,
      })),
    )
  }

  return NextResponse.json({ ok: true, questionCount: polished.questions.length })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: POST /api/parse/[paperId]/polish runs DeepSeek (member only)"
```

---

### Task 11: PolishButton 组件（V1 直接弹 FeatureNotReadyDialog）

**Files:**
- Create: `src/components/upload/PolishButton.tsx`

> 注：本任务原计划同时创建 `UpgradePrompt.tsx`（提示开通会员）。V1 因为没付费体系，统一用 Task 7 创建的 `FeatureNotReadyDialog`，不需要 UpgradePrompt。Codex 跑 V1 时跳过 UpgradePrompt 创建。

- [ ] **Step 1: 创建 PolishButton（V1 点击弹 FeatureNotReadyDialog）**

```typescript
'use client'

import { useState } from 'react'
import { FeatureNotReadyDialog } from '@/components/membership/FeatureNotReadyDialog'

export function PolishButton(_props: { paperId: string; onPolished: () => void }) {
  const [showDialog, setShowDialog] = useState(false)

  return (
    <>
      <button
        onClick={() => setShowDialog(true)}
        className="bg-purple-600 text-white text-sm px-3 py-1.5 rounded"
      >
        ✨ AI 洗稿
      </button>
      {showDialog && (
        <FeatureNotReadyDialog
          feature="AI 洗稿能让 OCR 后乱掉的题目重新规整"
          onClose={() => setShowDialog(false)}
        />
      )}
    </>
  )
}
```

- [ ] **Step 3: 把 PolishButton 加入 ParseEditor 顶部**

修改 `src/components/upload/ParseEditor.tsx`，在 `<button onClick={save}>` 旁边加：

```tsx
import { PolishButton } from './PolishButton'

// 在 JSX 顶部加：
<PolishButton paperId={paperId} onPolished={() => location.reload()} />
```

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: PolishButton + UpgradePrompt; integrate into ParseEditor"
```

---

## Phase 4: 段落翻译与查词深度信息（V1 UI 壳）

> **V1 状态：跳过 Task 12 (translate API 真实实现) 和 Task 14 (deep dict API)**。
> 直接做 Task 13 (ParagraphTranslate UI) 和 Task 15 (DictPanelDeep)，两者都改为点击弹 FeatureNotReadyDialog。
> Codex 跑 V1 时跳过 Task 12 和 Task 14。

### Task 12: POST /api/translate/paragraph（V2 启用，V1 跳过）

**Files:**
- Create: `src/app/api/translate/paragraph/route.ts`

- [ ] **Step 1: 创建路由（用 DeepSeek 翻译）**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session'
import { getMembership } from '@/lib/membership'

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const m = await getMembership(user.id)
  if (!m.isMember) return NextResponse.json({ error: 'member_required' }, { status: 402 })

  const { text } = await req.json() as { text: string }
  if (!text || text.length > 2000) return NextResponse.json({ error: 'invalid_text' }, { status: 400 })

  const r = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: '把英文段落翻译成自然流畅的中文。只输出翻译，不解释。' },
        { role: 'user', content: text },
      ],
      temperature: 0.3,
    }),
  })

  if (!r.ok) return NextResponse.json({ error: 'translate_failed' }, { status: 500 })
  const data = await r.json() as { choices: { message: { content: string } }[] }
  return NextResponse.json({ translation: data.choices[0].message.content })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: POST /api/translate/paragraph (member only)"
```

---

### Task 13: ParagraphTranslate 组件

**Files:**
- Create: `src/components/reader/ParagraphTranslate.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { useState } from 'react'
import { FeatureNotReadyDialog } from '@/components/membership/FeatureNotReadyDialog'

export function ParagraphTranslate(_props: { text: string }) {
  const [showDialog, setShowDialog] = useState(false)

  return (
    <>
      <button
        onClick={() => setShowDialog(true)}
        className="text-xs text-blue-600 hover:underline ml-2"
        title="段落翻译"
      >
        看译文
      </button>
      {showDialog && (
        <FeatureNotReadyDialog feature="段落翻译让你点段就看译文" onClose={() => setShowDialog(false)} />
      )}
    </>
  )
}
```

- [ ] **Step 2: 在 ReadingTextRenderer 段落末尾加 ParagraphTranslate**

修改 `src/components/reader/ReadingTextRenderer.tsx`，把 passage 按段落拆分（按双换行）并在每段末尾添加翻译按钮：

```tsx
import { ParagraphTranslate } from './ParagraphTranslate'

// 修改 passage 渲染部分：
<section className="leading-relaxed text-[1.05rem] text-ink">
  {passage.split('\n\n').map((para, idx) => (
    <p key={idx} className="mb-4">
      {para}
      <ParagraphTranslate text={para} />
    </p>
  ))}
</section>
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: per-paragraph translation toggle (member only)"
```

---

### Task 14: 查词深度信息 - GET /api/dictionary/word（V2 启用）

> **V1 状态：跳过本任务**。V1 沿用 M1 已有的 `/api/dictionary/batch`（仅基础字段：word, phonetic, translation_zh, pos），无需深度字段路由。DictPanelDeep（Task 15）在 V1 内只展示基础字段并对深度字段位置显示"会员可看"占位文案。

**Files:**
- Create: `src/app/api/dictionary/word/route.ts`

- [ ] **Step 1: 创建路由**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { sql } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'
import { getMembership } from '@/lib/membership'

export async function GET(req: NextRequest) {
  const word = new URL(req.url).searchParams.get('word')?.toLowerCase().replace(/[^a-z'-]/g, '')
  if (!word) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  const user = await getSessionUser()
  const member = user ? (await getMembership(user.id)).isMember : false

  // 基础字段所有人都能拿
  const basicCols = `word, phonetic, translation_zh, pos`
  const deepCols = `, definition_en, tag, exchange, collins, oxford, bnc, frq`

  const cols = member ? basicCols + deepCols : basicCols
  const r = await db.execute(sql.raw(
    `SELECT ${cols} FROM dictionary_entries WHERE word = $1 LIMIT 1`,
  ))
  // 注意：sql.raw 不会自动 escape，这里我们用安全的方式
  const result = await db.execute(sql`
    SELECT word, phonetic, translation_zh, pos
      ${member ? sql`, definition_en, tag, exchange, collins, oxford, bnc, frq` : sql``}
    FROM dictionary_entries
    WHERE word = ${word}
    LIMIT 1
  `)
  void r  // 不用 r，用 result
  if (!result.rows.length) return NextResponse.json({ entry: null })
  return NextResponse.json({ entry: result.rows[0], isMember: member })
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: GET /api/dictionary/word returns deep fields for members"
```

---

### Task 15: DictPanelDeep 组件

**Files:**
- Create: `src/components/reader/DictPanelDeep.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

interface Entry {
  word: string
  phonetic: string | null
  translation_zh: string | null
  pos: string | null
  definition_en?: string
  tag?: string
  exchange?: string
  collins?: number
  oxford?: number
  bnc?: number
  frq?: number
}

interface Props {
  entry: Entry
  isMember: boolean
}

export function DictPanelDeep({ entry, isMember }: Props) {
  return (
    <div className="text-sm">
      <div className="flex items-baseline gap-2 mb-2">
        <span className="text-lg font-semibold">{entry.word}</span>
        {entry.phonetic && <span className="text-gray-500">/{entry.phonetic}/</span>}
      </div>
      {entry.pos && <p className="text-xs text-gray-500">{entry.pos}</p>}
      {entry.translation_zh && <p className="font-medium mt-1">{entry.translation_zh}</p>}
      {isMember ? (
        <>
          {entry.definition_en && (
            <p className="mt-2 text-xs text-gray-600 italic">{entry.definition_en}</p>
          )}
          {entry.exchange && (
            <p className="mt-1 text-xs text-gray-500">变形：{entry.exchange}</p>
          )}
          {(entry.collins || entry.oxford) && (
            <p className="mt-1 text-xs text-gray-500">
              {entry.collins ? `柯林斯 ${entry.collins}★` : ''}
              {entry.oxford ? ' · 牛津核心' : ''}
            </p>
          )}
          {entry.tag && (
            <p className="mt-1 text-xs text-gray-500">考试：{entry.tag}</p>
          )}
        </>
      ) : (
        <p className="mt-2 text-xs text-gray-400">
          会员可看：英文释义、词形变化、词频、考研本义等
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 把它接进现有查词流程**

修改 `src/lib/dictionary.ts`，让 `lookupDictionaryWord` 调用 `/api/dictionary/word` 而非 batch 接口（仅单词查询场景）。或直接在 ReaderShell 的查词回调中走 `/api/dictionary/word` 并渲染 DictPanelDeep。

具体改动按 M1 实现的查词流程而定，关键是单词点击后呼出 DictPanelDeep 取代旧的 popover 内容。

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: DictPanelDeep with member-gated rich fields"
```

---

## Phase 5: 学习打卡（全员免费）

### Task 16: 时区/日期工具

**Files:**
- Create: `src/lib/date.ts`

- [ ] **Step 1: 创建 date.ts**

```typescript
// 全站使用 Asia/Shanghai
const TZ = 'Asia/Shanghai'

export function todayInShanghai(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return formatter.format(new Date())  // YYYY-MM-DD
}

export function daysBetween(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00+08:00')
  const db = new Date(b + 'T00:00:00+08:00')
  return Math.round((db.getTime() - da.getTime()) / (24 * 60 * 60 * 1000))
}

export function daysAgoFromToday(date: string): number {
  return daysBetween(date, todayInShanghai())
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: Shanghai timezone date utils"
```

---

### Task 17: 打卡判定逻辑

**Files:**
- Create: `src/lib/checkin.ts`

- [ ] **Step 1: 创建 checkin.ts**

```typescript
import { db } from '@/db/client'
import { checkinSettings, checkins } from '@/db/schema'
import { and, eq, asc } from 'drizzle-orm'
import { todayInShanghai } from './date'

export interface ChallengeStatus {
  challengeName: string | null
  targetDate: string
  daysUntilTarget: number
  totalDays: number
  currentStreak: number
  longestStreak: number
  isCheckedToday: boolean
}

export async function listChallenges(userId: string) {
  return await db
    .select()
    .from(checkinSettings)
    .where(and(eq(checkinSettings.userId, userId), eq(checkinSettings.enabled, true)))
    .orderBy(asc(checkinSettings.createdAt))
}

export async function listCheckinDates(userId: string): Promise<string[]> {
  const rows = await db
    .select({ date: checkins.date })
    .from(checkins)
    .where(eq(checkins.userId, userId))
    .orderBy(asc(checkins.date))
  return rows.map((r) => String(r.date))
}

function calcStreak(dates: string[]): { current: number; longest: number } {
  if (!dates.length) return { current: 0, longest: 0 }
  const sorted = [...new Set(dates)].sort()
  let longest = 1
  let cur = 1
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1] + 'T00:00:00+08:00')
    const next = new Date(sorted[i] + 'T00:00:00+08:00')
    const diff = Math.round((next.getTime() - prev.getTime()) / 86400000)
    if (diff === 1) { cur++; longest = Math.max(longest, cur) }
    else { cur = 1 }
  }
  // 当前连续：从最后一天往回数
  const last = sorted[sorted.length - 1]
  const today = todayInShanghai()
  const lastVsToday = Math.round(
    (new Date(today + 'T00:00:00+08:00').getTime() - new Date(last + 'T00:00:00+08:00').getTime()) / 86400000,
  )
  if (lastVsToday > 1) return { current: 0, longest }
  // 从 last 向前数连续天数
  let current = 1
  for (let i = sorted.length - 2; i >= 0; i--) {
    const d1 = new Date(sorted[i] + 'T00:00:00+08:00')
    const d2 = new Date(sorted[i + 1] + 'T00:00:00+08:00')
    if (Math.round((d2.getTime() - d1.getTime()) / 86400000) === 1) current++
    else break
  }
  return { current, longest }
}

export async function isPaidToday(userId: string, setting: typeof checkinSettings.$inferSelect): Promise<boolean> {
  const today = todayInShanghai()
  const row = (await db.select().from(checkins).where(and(eq(checkins.userId, userId), eq(checkins.date, today))).limit(1))[0]
  if (!row) return false
  const need = setting.dailyTargetCount
  if (setting.dailyTargetType === 'article') return row.completedArticles >= need
  return row.completedPapers >= need
}

export async function challengeStatus(
  userId: string,
  setting: typeof checkinSettings.$inferSelect,
): Promise<ChallengeStatus> {
  const dates = await listCheckinDates(userId)
  const { current, longest } = calcStreak(dates)
  const today = todayInShanghai()
  const target = String(setting.targetDate)
  const days = Math.max(0, Math.round(
    (new Date(target + 'T00:00:00+08:00').getTime() - new Date(today + 'T00:00:00+08:00').getTime()) / 86400000,
  ))
  return {
    challengeName: setting.challengeName,
    targetDate: target,
    daysUntilTarget: days,
    totalDays: dates.length,
    currentStreak: current,
    longestStreak: longest,
    isCheckedToday: await isPaidToday(userId, setting),
  }
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: checkin status logic with streak calc"
```

---

### Task 18: GET /api/checkin/today + POST /api/checkin/settings + GET /api/checkin/history

**Files:**
- Create: `src/app/api/checkin/today/route.ts`
- Create: `src/app/api/checkin/settings/route.ts`
- Create: `src/app/api/checkin/history/route.ts`

- [ ] **Step 1: 今日聚合**

```typescript
// src/app/api/checkin/today/route.ts
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session'
import { listChallenges, challengeStatus } from '@/lib/checkin'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const challenges = await listChallenges(user.id)
  const status = await Promise.all(challenges.map((c) => challengeStatus(user.id, c)))
  const anyChecked = status.some((s) => s.isCheckedToday)
  return NextResponse.json({ challenges: status, anyChecked })
}
```

- [ ] **Step 2: 设置 CRUD**

```typescript
// src/app/api/checkin/settings/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { checkinSettings } from '@/db/schema'
import { and, eq } from 'drizzle-orm'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const list = await db.select().from(checkinSettings).where(eq(checkinSettings.userId, user.id))
  return NextResponse.json({ settings: list })
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const body = await req.json() as {
    dailyTargetType: 'article' | 'paper'
    dailyTargetCount: number
    targetDate: string
    challengeName?: string
  }
  if (!['article', 'paper'].includes(body.dailyTargetType)) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  if (body.dailyTargetCount < 1 || body.dailyTargetCount > 20) return NextResponse.json({ error: 'invalid_count' }, { status: 400 })
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.targetDate)) return NextResponse.json({ error: 'invalid_date' }, { status: 400 })
  const row = await db.insert(checkinSettings).values({
    userId: user.id,
    dailyTargetType: body.dailyTargetType,
    dailyTargetCount: body.dailyTargetCount,
    targetDate: body.targetDate,
    challengeName: body.challengeName ?? null,
    enabled: true,
  }).returning()
  return NextResponse.json({ challenge: row[0] })
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id_required' }, { status: 400 })
  await db.delete(checkinSettings).where(and(eq(checkinSettings.id, id), eq(checkinSettings.userId, user.id)))
  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 3: 历史日历**

```typescript
// src/app/api/checkin/history/route.ts
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/session'
import { listCheckinDates } from '@/lib/checkin'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauth' }, { status: 401 })
  const dates = await listCheckinDates(user.id)
  return NextResponse.json({ dates })
}
```

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: checkin APIs (today/settings/history)"
```

---

### Task 19: CheckinSettingsForm 组件

**Files:**
- Create: `src/components/checkin/CheckinSettingsForm.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { useState } from 'react'

interface Props {
  onCreated: () => void
}

export function CheckinSettingsForm({ onCreated }: Props) {
  const [type, setType] = useState<'article' | 'paper'>('article')
  const [count, setCount] = useState(1)
  const [date, setDate] = useState('')
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const r = await fetch('/api/checkin/settings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          dailyTargetType: type,
          dailyTargetCount: count,
          targetDate: date,
          challengeName: name || undefined,
        }),
      })
      if (r.ok) onCreated()
    } finally { setSaving(false) }
  }

  return (
    <form onSubmit={submit} className="border rounded-lg p-4 flex flex-col gap-3">
      <label className="text-sm">
        挑战名称（可选）
        <input value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded px-2 py-1" placeholder="如：2026 考研冲刺" />
      </label>
      <label className="text-sm">
        目标日期（如考研日）
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full border rounded px-2 py-1" required />
      </label>
      <div className="flex gap-2 items-center">
        <span className="text-sm">每天完成</span>
        <input type="number" min={1} max={20} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-16 border rounded px-2 py-1" />
        <select value={type} onChange={(e) => setType(e.target.value as 'article' | 'paper')} className="border rounded px-2 py-1">
          <option value="article">篇阅读</option>
          <option value="paper">张试卷</option>
        </select>
      </div>
      <button type="submit" disabled={saving} className="bg-black text-white py-2 rounded">
        {saving ? '保存中…' : '开始挑战'}
      </button>
    </form>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: CheckinSettingsForm with date picker + custom count"
```

---

### Task 20: CalendarHeatmap 组件

**Files:**
- Create: `src/components/checkin/CalendarHeatmap.tsx`

- [ ] **Step 1: 创建简易热力图（90 天网格）**

```typescript
'use client'

interface Props {
  dates: string[]  // YYYY-MM-DD
}

export function CalendarHeatmap({ dates }: Props) {
  const set = new Set(dates)
  const cells: { date: string; checked: boolean }[] = []
  for (let i = 89; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const s = d.toISOString().slice(0, 10)
    cells.push({ date: s, checked: set.has(s) })
  }
  return (
    <div className="grid grid-cols-15 gap-[3px]" style={{ gridTemplateColumns: 'repeat(15, 1fr)' }}>
      {cells.map((c) => (
        <div
          key={c.date}
          title={c.date}
          className={`aspect-square rounded-[2px] ${
            c.checked ? 'bg-green-500' : 'bg-gray-200'
          }`}
        />
      ))}
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: CalendarHeatmap (last 90 days grid)"
```

---

### Task 21: ChallengeList 组件

**Files:**
- Create: `src/components/checkin/ChallengeList.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

interface ChallengeStatus {
  challengeName: string | null
  targetDate: string
  daysUntilTarget: number
  totalDays: number
  currentStreak: number
  longestStreak: number
  isCheckedToday: boolean
}

interface Props {
  challenges: ChallengeStatus[]
}

export function ChallengeList({ challenges }: Props) {
  if (!challenges.length) return null
  return (
    <div className="flex flex-col gap-3">
      {challenges.map((c) => (
        <div key={c.targetDate + (c.challengeName || '')} className="border rounded-lg p-4">
          <div className="flex justify-between items-baseline">
            <p className="font-semibold">{c.challengeName || '我的挑战'}</p>
            {c.isCheckedToday ? (
              <span className="text-xs text-green-600">今日已打卡 ✓</span>
            ) : (
              <span className="text-xs text-gray-500">今日未完成</span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">
            目标 {c.targetDate} · 距今 {c.daysUntilTarget} 天
          </p>
          <div className="flex gap-4 text-sm mt-2">
            <span>累计 {c.totalDays} 天</span>
            <span>当前连续 {c.currentStreak} 天</span>
            <span>最长 {c.longestStreak} 天</span>
          </div>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: ChallengeList rendering multi-challenge status"
```

---

### Task 22: 打卡中心页

**Files:**
- Create: `src/app/(app)/checkin/page.tsx`

- [ ] **Step 1: 创建页面**

```typescript
'use client'

import { useEffect, useState } from 'react'
import { CheckinSettingsForm } from '@/components/checkin/CheckinSettingsForm'
import { CalendarHeatmap } from '@/components/checkin/CalendarHeatmap'
import { ChallengeList } from '@/components/checkin/ChallengeList'

interface ChallengeStatus {
  challengeName: string | null
  targetDate: string
  daysUntilTarget: number
  totalDays: number
  currentStreak: number
  longestStreak: number
  isCheckedToday: boolean
}

export default function CheckinPage() {
  const [challenges, setChallenges] = useState<ChallengeStatus[]>([])
  const [dates, setDates] = useState<string[]>([])
  const [showForm, setShowForm] = useState(false)

  function reload() {
    fetch('/api/checkin/today').then((r) => r.json()).then((d) => setChallenges(d.challenges || []))
    fetch('/api/checkin/history').then((r) => r.json()).then((d) => setDates(d.dates || []))
  }

  useEffect(reload, [])

  return (
    <div className="max-w-3xl mx-auto p-6 flex flex-col gap-6">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">打卡中心</h1>
        <button onClick={() => setShowForm((v) => !v)} className="text-sm border px-3 py-1 rounded">
          {showForm ? '取消' : '+ 新挑战'}
        </button>
      </header>

      {showForm && <CheckinSettingsForm onCreated={() => { setShowForm(false); reload() }} />}

      <ChallengeList challenges={challenges} />

      <section>
        <h2 className="text-sm text-gray-500 mb-2">最近 90 天</h2>
        <CalendarHeatmap dates={dates} />
      </section>
    </div>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A
git commit -m "feat: /checkin page with settings, list, heatmap"
```

---

### Task 23: CheckinIcon 顶栏图标

**Files:**
- Create: `src/components/checkin/CheckinIcon.tsx`

- [ ] **Step 1: 创建组件**

```typescript
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

export function CheckinIcon() {
  const [checked, setChecked] = useState<boolean | null>(null)
  const [totalDays, setTotalDays] = useState(0)

  useEffect(() => {
    fetch('/api/checkin/today').then((r) => r.json()).then((d) => {
      setChecked(d.anyChecked)
      setTotalDays(d.challenges?.[0]?.totalDays || 0)
    }).catch(() => setChecked(false))
  }, [])

  return (
    <Link href="/checkin" className="flex items-center gap-1 text-sm" title="打卡中心">
      <span className={checked ? 'text-orange-500' : 'text-gray-400'}>🔥</span>
      {totalDays > 0 && <span className="text-xs">{totalDays}</span>}
    </Link>
  )
}
```

- [ ] **Step 2: 在 (app)/layout.tsx 中加入顶栏放图标**

修改 `src/app/(app)/layout.tsx`，包一层简单顶栏：

```tsx
import { CheckinIcon } from '@/components/checkin/CheckinIcon'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser()
  if (!user) redirect('/login')
  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex justify-between items-center px-4 py-2 border-b">
        <a href="/" className="font-semibold">考研英语阅读器</a>
        <CheckinIcon />
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
}
```

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: CheckinIcon in top bar (colored when checked-in today)"
```

---

### Task 24: ShareCard 组件（打卡分享）

**Files:**
- Create: `src/components/checkin/ShareCard.tsx`
- Modify: `package.json`（加 `html-to-image`）

- [ ] **Step 1: 安装库**

```bash
npm install html-to-image
```

- [ ] **Step 2: 创建分享卡片**

```typescript
'use client'

import { useRef } from 'react'
import * as htmlToImage from 'html-to-image'

interface Props {
  totalDays: number
  currentStreak: number
  targetDate: string
  daysUntilTarget: number
}

export function ShareCard({ totalDays, currentStreak, targetDate, daysUntilTarget }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  async function download() {
    if (!ref.current) return
    const dataUrl = await htmlToImage.toPng(ref.current, { pixelRatio: 2 })
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `checkin-${new Date().toISOString().slice(0, 10)}.png`
    a.click()
  }

  return (
    <div>
      <div
        ref={ref}
        className="w-80 p-6 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl text-center"
      >
        <p className="text-sm text-gray-500">我在考研英语阅读器</p>
        <p className="text-4xl font-bold mt-2">已坚持 {totalDays} 天</p>
        <p className="text-sm mt-1">当前连续 {currentStreak} 天</p>
        <div className="mt-4 text-sm text-gray-700">
          目标 {targetDate} · 还有 {daysUntilTarget} 天
        </div>
        <p className="mt-4 text-xs text-gray-400">— 一起来刷真题 —</p>
      </div>
      <button onClick={download} className="mt-3 text-sm bg-black text-white px-4 py-1 rounded">
        下载分享图
      </button>
    </div>
  )
}
```

- [ ] **Step 3: 在 /checkin 页加入 ShareCard**

修改 `src/app/(app)/checkin/page.tsx`，在 ChallengeList 后加：

```tsx
import { ShareCard } from '@/components/checkin/ShareCard'

{challenges[0] && (
  <section>
    <h2 className="text-sm text-gray-500 mb-2">分享打卡</h2>
    <ShareCard
      totalDays={challenges[0].totalDays}
      currentStreak={challenges[0].currentStreak}
      targetDate={challenges[0].targetDate}
      daysUntilTarget={challenges[0].daysUntilTarget}
    />
  </section>
)}
```

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "feat: ShareCard with html-to-image download"
```

---

## Phase 6: 收尾

### Task 25: 端到端验证

**Files:**
- 无

- [ ] **Step 1: 测试支付流程**

Run: `npm run dev`
1. 登录 → /pricing → 选月度会员
2. 弹出二维码（开发环境若没真实证书可临时 mock 二维码 URL）
3. webhook 触发后，/membership 应显示"月度会员 · 到期 X 月 X 日"

- [ ] **Step 2: 测试 AI 洗稿**

1. 上传一份排版乱的 docx
2. 进 ParseEditor 点 "✨ AI 洗稿"
3. 非会员看到 UpgradePrompt
4. 升级后再点，看到结构化结果替换原数据

- [ ] **Step 3: 测试打卡**

1. /checkin 创建挑战：目标 2026-12-20，每天 1 篇
2. 去 / 进 reader 答完 1 篇阅读交卷
3. 回 /checkin，看到"今日已打卡 ✓"，累计 +1
4. 顶栏图标变橙色
5. 点 ShareCard 下载分享图

- [ ] **Step 4: 提交**

```bash
git commit --allow-empty -m "chore: M3 e2e verification (UI shell + polish stub + checkin)"
```

---

### Task 26: 合并

- [ ] **Step 1: 合并**

```bash
git checkout main
git merge m3-membership-ai-checkin --no-ff -m "feat(m3): membership UI shell + AI feature stubs + checkin loop (V1, no real payment)"
git branch -d m3-membership-ai-checkin
```

---

## V1 验收 Checklist

**会员体系（UI 壳）**

- [ ] /pricing 月度/年度卡片显示，点"立即开通"弹 FeatureNotReadyDialog
- [ ] /membership 显示当前 tier=free（V1 无付费）
- [ ] 整站没有真实微信支付调用

**AI 功能（UI 壳）**

- [ ] ParseEditor 内"✨ AI 洗稿"按钮存在，点击弹 FeatureNotReadyDialog
- [ ] ReadingTextRenderer 段落末尾"看译文"按钮存在，点击弹 FeatureNotReadyDialog

**学习打卡（完整功能）**

- [ ] /checkin 创建挑战 + 多挑战并存
- [ ] 完成答题自动写入 checkins，挑战进度更新
- [ ] 顶栏 CheckinIcon 反映今日是否打卡（橙色 vs 灰色）
- [ ] ShareCard 能生成并下载图片
- [ ] CalendarHeatmap 显示 90 天打卡密度

**通用**

- [ ] `npm run build` 通过
- [ ] 全站无对 DeepSeek、微信支付的真实 HTTP 调用

## V2 启用付费时要补的（不属于 V1 验收）

- 申请微信支付商户号 + 证书
- 实现 Task 3-6 的真实代码
- 实现 Task 9-10 的真实 DeepSeek 调用
- 实现 Task 12 的真实段落翻译
- 实现 Task 14 的真实深度查词路由
- 修改 PricingCard、PolishButton、ParagraphTranslate 把 FeatureNotReadyDialog 改为真实业务逻辑
- 在 `.env.local` 设 `ENABLE_PAID_TIER=true`
