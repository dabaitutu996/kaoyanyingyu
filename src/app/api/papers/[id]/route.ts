import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { getDevPaperById, isDevFastMode } from '@/lib/dev-fast'
import { getSessionUser } from '@/lib/session'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  if (isDevFastMode()) {
    const paper = getDevPaperById(id)
    if (!paper) return NextResponse.json({ error: 'not_found' }, { status: 404 })
    return NextResponse.json({ paper })
  }
  const row = (await db.select().from(papers).where(eq(papers.id, id)).limit(1))[0]

  if (!row) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  if (row.source === 'user_upload') {
    const user = await getSessionUser()
    if (!user || row.ownerUserId !== user.id) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 })
    }
  }

  return NextResponse.json({ paper: row })
}
