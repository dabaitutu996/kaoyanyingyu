import { and, desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/db/client'
import { attemptSessions, papers } from '@/db/schema'
import { getDevHistory, isDevFastMode } from '@/lib/dev-fast'
import { getSessionUser } from '@/lib/session'

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ examSetKey: string }> },
) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ items: [] }, { status: 401 })

  const { examSetKey } = await params
  if (isDevFastMode()) {
    return NextResponse.json({
      items: getDevHistory(user.id)
        .filter((item) => item.examSetKey === examSetKey)
        .map((item, index) => ({
          session: {
            id: `dev-session:${index}`,
            submittedAt: item.submittedAt,
            correctCount: item.correct,
            wrongCount: item.wrong,
          },
          paper: {
            title: item.paperTitle,
            section: item.section,
          },
        })),
    })
  }

  const items = await db
    .select({
      session: attemptSessions,
      paper: papers,
    })
    .from(attemptSessions)
    .innerJoin(papers, eq(papers.id, attemptSessions.paperId))
    .where(and(eq(attemptSessions.userId, user.id), eq(attemptSessions.examSetKey, examSetKey)))
    .orderBy(desc(attemptSessions.submittedAt))

  return NextResponse.json({ items })
}
