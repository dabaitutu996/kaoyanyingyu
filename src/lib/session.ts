import { cookies } from 'next/headers'
import { and, eq, gt } from 'drizzle-orm'
import { db } from '@/db/client'
import { sessions, users } from '@/db/schema'
import { getDevUserFromCookies, isDevFastMode } from '@/lib/dev-fast'

export async function getSessionUser() {
  if (isDevFastMode()) {
    const devUser = await getDevUserFromCookies()
    if (devUser) return devUser
  }

  const token = (await cookies()).get('session_token')?.value
  if (!token) return null

  const row = (
    await db
      .select({ user: users })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.token, token), gt(sessions.expiresAt, new Date())))
      .limit(1)
  )[0]

  return row?.user ?? null
}
