import { and, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { checkinSettings, checkins } from '@/db/schema'
import { buildTodaySummary } from '@/lib/checkin'
import { getDevCheckinSettings, getDevTodaySummary, isDevFastMode } from '@/lib/dev-fast'
import { formatDateKey } from '@/lib/date'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ today: null }, { status: 401 })

  if (isDevFastMode()) {
    return NextResponse.json({
      today: getDevTodaySummary(user.id),
      setting: getDevCheckinSettings(user.id)[0] ?? null,
    })
  }

  const dateKey = formatDateKey()
  const setting = (
    await db.select().from(checkinSettings).where(eq(checkinSettings.userId, user.id)).limit(1)
  )[0]
  const today = (
    await db
      .select()
      .from(checkins)
      .where(and(eq(checkins.userId, user.id), eq(checkins.date, dateKey)))
      .limit(1)
  )[0]

  return NextResponse.json({
    today: buildTodaySummary(today || null),
    setting,
  })
}
