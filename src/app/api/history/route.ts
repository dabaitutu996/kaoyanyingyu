import { desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { attemptSessions } from '@/db/schema'
import { getDevHistory, isDevFastMode } from '@/lib/dev-fast'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ groups: [] }, { status: 401 })

  if (isDevFastMode()) {
    const grouped = new Map<string, number>()
    for (const item of getDevHistory(user.id)) {
      grouped.set(item.examSetKey, (grouped.get(item.examSetKey) ?? 0) + 1)
    }
    return NextResponse.json({
      groups: Array.from(grouped.entries()).map(([examSetKey, count]) => ({
        examSetKey,
        count,
      })),
    })
  }

  const sessions = await db
    .select()
    .from(attemptSessions)
    .where(eq(attemptSessions.userId, user.id))
    .orderBy(desc(attemptSessions.submittedAt))

  const grouped = new Map<string, typeof sessions>()
  for (const session of sessions) {
    if (!grouped.has(session.examSetKey)) grouped.set(session.examSetKey, [])
    grouped.get(session.examSetKey)!.push(session)
  }

  return NextResponse.json({
    groups: Array.from(grouped.entries()).map(([examSetKey, items]) => ({
      examSetKey,
      count: items.length,
      items,
    })),
  })
}
