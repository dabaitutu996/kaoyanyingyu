import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { checkinSettings } from '@/db/schema'
import { getDevCheckinSettings, isDevFastMode, setDevCheckinSetting } from '@/lib/dev-fast'
import { formatDateKey } from '@/lib/date'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ settings: [] }, { status: 401 })

  if (isDevFastMode()) {
    return NextResponse.json({ settings: getDevCheckinSettings(user.id) })
  }

  const settings = await db.select().from(checkinSettings).where(eq(checkinSettings.userId, user.id))
  return NextResponse.json({ settings })
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const body = (await req.json().catch(() => ({}))) as {
    dailyTargetType?: string
    dailyTargetCount?: number
    challengeName?: string
  }

  if (isDevFastMode()) {
    const row = {
      id: `dev-setting:${user.id}`,
      challengeName: body.challengeName || '每日阅读',
      dailyTargetType: body.dailyTargetType === 'paper' ? 'paper' : 'article',
      dailyTargetCount: Math.max(1, Number(body.dailyTargetCount || 1)),
    }
    setDevCheckinSetting(user.id, row)
    return NextResponse.json({ setting: row })
  }

  await db.delete(checkinSettings).where(eq(checkinSettings.userId, user.id))
  const row = (
    await db
      .insert(checkinSettings)
      .values({
        userId: user.id,
        dailyTargetType: body.dailyTargetType === 'paper' ? 'paper' : 'article',
        dailyTargetCount: Math.max(1, Number(body.dailyTargetCount || 1)),
        targetDate: formatDateKey(),
        challengeName: body.challengeName || '每日阅读',
      })
      .returning()
  )[0]

  return NextResponse.json({ setting: row })
}
