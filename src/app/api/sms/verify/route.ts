import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { users, sessions, verifications } from '@/db/schema'
import { and, eq, gt } from 'drizzle-orm'
import { randomBytes } from 'node:crypto'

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
  await db.insert(sessions).values({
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
