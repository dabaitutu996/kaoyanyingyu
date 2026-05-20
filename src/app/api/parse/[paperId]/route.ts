import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { enqueueParse } from '@/lib/job-queue'
import { getSessionUser } from '@/lib/session'

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ paperId: string }> },
) {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const { paperId } = await params
  const paper = (await db.select().from(papers).where(eq(papers.id, paperId)).limit(1))[0]
  if (!paper) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }
  if (paper.source === 'user_upload' && paper.ownerUserId !== user.id) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }

  await db
    .update(papers)
    .set({
      parseStatus: 'pending',
      updatedAt: new Date(),
    })
    .where(eq(papers.id, paperId))

  enqueueParse(paperId)
  return NextResponse.json({ ok: true })
}
