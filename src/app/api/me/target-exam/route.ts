import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { users } from '@/db/schema'
import {
  getDevUserCookieName,
  getDevUserFromCookies,
  isDevFastMode,
  serializeDevUser,
} from '@/lib/dev-fast'
import { getSessionUser } from '@/lib/session'

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const body = await req.json().catch(() => ({}))
  const targetExam = body.targetExam

  if (targetExam !== 'english_1' && targetExam !== 'english_2') {
    return NextResponse.json({ error: 'invalid_target_exam' }, { status: 400 })
  }

  if (isDevFastMode()) {
    const devUser = await getDevUserFromCookies()
    if (!devUser) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
    const nextUser = { ...devUser, targetExam }
    const res = NextResponse.json({ ok: true })
    res.cookies.set(getDevUserCookieName(), serializeDevUser(nextUser), {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    })
    return res
  }

  await db
    .update(users)
    .set({
      targetExam,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id))

  return NextResponse.json({ ok: true })
}
