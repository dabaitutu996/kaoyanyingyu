import { desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { checkins } from '@/db/schema'
import { getDevHistory, isDevFastMode } from '@/lib/dev-fast'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ history: [] }, { status: 401 })

  if (isDevFastMode()) {
    return NextResponse.json({
      history: getDevHistory(user.id).map((item) => ({
        date: item.submittedAt.slice(0, 10),
        completedArticles: 1,
        completedPapers: 0,
      })),
    })
  }

  const history = await db
    .select()
    .from(checkins)
    .where(eq(checkins.userId, user.id))
    .orderBy(desc(checkins.date))

  return NextResponse.json({ history })
}
