import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { sessions, users } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { randomBytes } from 'node:crypto'
import {
  buildDevUser,
  getDevUserCookieName,
  isDevFastMode,
  serializeDevUser,
} from '@/lib/dev-fast'

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === 'production') {
    return new NextResponse(null, { status: 404 })
  }

  const body = await req.json().catch(() => ({}))
  const phone = typeof body.phone === 'string' && body.phone ? body.phone : '13800000000'

  if (isDevFastMode()) {
    const user = buildDevUser(phone)
    const res = NextResponse.json({ ok: true, userId: user.id, phone })
    res.cookies.set(getDevUserCookieName(), serializeDevUser(user), {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    })
    return res
  }

  let user = (await db.select().from(users).where(eq(users.phone, phone)).limit(1))[0]
  if (!user) {
    const inserted = await db.insert(users).values({ phone }).returning()
    user = inserted[0]
  }

  const token = randomBytes(32).toString('hex')
  await db.insert(sessions).values({
    userId: user.id,
    token,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  })

  const res = NextResponse.json({ ok: true, userId: user.id, phone })
  res.cookies.set('session_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 30 * 24 * 60 * 60,
    path: '/',
  })
  return res
}
