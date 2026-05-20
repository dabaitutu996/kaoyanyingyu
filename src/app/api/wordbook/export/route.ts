import { eq } from 'drizzle-orm'
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db/client'
import { wordbookEntries } from '@/db/schema'
import { isDevFastMode } from '@/lib/dev-fast'
import { toWordbookCsv, toWordbookTxt } from '@/lib/export'
import { getSessionUser } from '@/lib/session'

export async function GET(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const format = new URL(req.url).searchParams.get('format') || 'txt'
  if (isDevFastMode()) {
    return new NextResponse(format === 'csv' ? 'word,note,sourceContext\n' : '', {
      headers: { 'content-type': format === 'csv' ? 'text/csv; charset=utf-8' : 'text/plain; charset=utf-8' },
    })
  }
  const rows = await db.select().from(wordbookEntries).where(eq(wordbookEntries.userId, user.id))

  if (format === 'csv') {
    return new NextResponse(toWordbookCsv(rows), {
      headers: { 'content-type': 'text/csv; charset=utf-8' },
    })
  }

  return new NextResponse(toWordbookTxt(rows), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
