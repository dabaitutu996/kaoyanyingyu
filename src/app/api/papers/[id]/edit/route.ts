import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { papers, questions } from '@/db/schema'
import { getSessionUser } from '@/lib/session'

interface EditableQuestion {
  id?: string
  questionNumber: number
  questionType: string
  stem: string
  options: Record<string, string> | null
  correctAnswer: unknown
  positionAnchor?: Record<string, unknown> | null
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const paper = (await db.select().from(papers).where(eq(papers.id, id)).limit(1))[0]
  if (!paper) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }
  if (paper.source === 'user_upload' && paper.ownerUserId !== user.id) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }

  const body = (await req.json().catch(() => ({}))) as {
    title?: string
    section?: string
    parsedData?: Record<string, unknown> | null
    questions?: EditableQuestion[]
  }

  await db
    .update(papers)
    .set({
      title: body.title ?? paper.title,
      section: body.section ?? paper.section,
      parsedData: body.parsedData ?? paper.parsedData,
      parseStatus: 'ready',
      updatedAt: new Date(),
    })
    .where(eq(papers.id, id))

  if (Array.isArray(body.questions)) {
    await db.delete(questions).where(eq(questions.paperId, id))
    if (body.questions.length) {
      await db.insert(questions).values(
        body.questions.map((question) => ({
          paperId: id,
          questionNumber: question.questionNumber,
          questionType: question.questionType,
          stem: question.stem,
          options: question.options,
          correctAnswer: question.correctAnswer,
          positionAnchor: question.positionAnchor ?? null,
        })),
      )
    }
  }

  return NextResponse.json({ ok: true })
}
