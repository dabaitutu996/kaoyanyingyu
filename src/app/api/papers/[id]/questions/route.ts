import { NextResponse } from 'next/server'
import { asc, eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { papers, questions } from '@/db/schema'
import { getDevPaperById, getDevQuestionsByPaperId, isDevFastMode } from '@/lib/dev-fast'
import { getSessionUser } from '@/lib/session'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  if (isDevFastMode()) {
    const paper = getDevPaperById(id)
    if (!paper) return NextResponse.json({ error: 'not_found' }, { status: 404 })
    return NextResponse.json({ questions: getDevQuestionsByPaperId(id) })
  }
  const paper = (await db.select().from(papers).where(eq(papers.id, id)).limit(1))[0]

  if (!paper) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  if (paper.source === 'user_upload') {
    const user = await getSessionUser()
    if (!user || paper.ownerUserId !== user.id) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 })
    }
  }

  const list = await db
    .select()
    .from(questions)
    .where(eq(questions.paperId, id))
    .orderBy(asc(questions.questionNumber))

  return NextResponse.json({ questions: list })
}
