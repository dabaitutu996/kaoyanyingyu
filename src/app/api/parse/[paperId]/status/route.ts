import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { papers, questions } from '@/db/schema'
import { getSessionUser } from '@/lib/session'

export async function GET(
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

  const questionRows = await db.select().from(questions).where(eq(questions.paperId, paperId))

  return NextResponse.json({
    paper,
    questions: questionRows,
  })
}
