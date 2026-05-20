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
