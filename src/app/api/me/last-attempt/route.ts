import { NextResponse } from 'next/server'
import { and, desc, eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { attemptSessions, papers } from '@/db/schema'
import { getSessionUser } from '@/lib/session'

export async function GET() {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ last: null }, { status: 401 })
  }

  const row = (
    await db
      .select({
        session: attemptSessions,
        paper: papers,
      })
      .from(attemptSessions)
      .innerJoin(papers, eq(papers.id, attemptSessions.paperId))
      .where(and(eq(attemptSessions.userId, user.id), eq(attemptSessions.status, 'in_progress')))
      .orderBy(desc(attemptSessions.startedAt))
      .limit(1)
  )[0]

  if (!row) {
    return NextResponse.json({ last: null })
  }

  return NextResponse.json({
    last: {
      examSetKey: row.session.examSetKey,
      year: row.paper.year,
      examType: row.paper.examType,
      section: row.paper.section,
      paperId: row.paper.id,
      startedAt: row.session.startedAt,
    },
  })
}
