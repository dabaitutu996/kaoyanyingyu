import { NextRequest, NextResponse } from 'next/server'
import { and, desc, eq, isNull } from 'drizzle-orm'
import { db } from '@/db/client'
import { attemptSessions, papers } from '@/db/schema'
import { getDevPapersByExamType, isDevFastMode } from '@/lib/dev-fast'
import { EXAM_TYPES, SECTIONS, type ExamType } from '@/lib/exam-set'
import { getSessionUser } from '@/lib/session'

export async function GET(req: NextRequest) {
  const examType = new URL(req.url).searchParams.get('exam_type') as ExamType | null

  if (!examType || !EXAM_TYPES.includes(examType)) {
    return NextResponse.json({ error: 'exam_type_required' }, { status: 400 })
  }

  if (isDevFastMode()) {
    const rows = getDevPapersByExamType(examType)
    const sectionOrder = new Map(SECTIONS.map((section, index) => [section, index]))
    const grouped = new Map<number, typeof rows>()

    for (const row of rows) {
      if (!grouped.has(row.year)) grouped.set(row.year, [])
      grouped.get(row.year)!.push(row)
    }

    return NextResponse.json({
      years: Array.from(grouped.entries())
        .sort((a, b) => b[0] - a[0])
        .map(([year, paperList]) => ({
          year,
          isNew: year === 2024,
          papers: [...paperList]
            .sort(
              (left, right) =>
                (sectionOrder.get(left.section) ?? 999) - (sectionOrder.get(right.section) ?? 999),
            )
            .map((paper) => ({
              id: paper.id,
              section: paper.section,
              isInteractive: paper.isInteractive,
              status: 'untouched',
            })),
        })),
    })
  }

  const rows = await db
    .select()
    .from(papers)
    .where(and(eq(papers.examType, examType), eq(papers.source, 'official'), isNull(papers.ownerUserId)))
    .orderBy(desc(papers.year))

  const sectionOrder = new Map(SECTIONS.map((section, index) => [section, index]))
  const grouped = new Map<number, typeof rows>()

  for (const row of rows) {
    if (row.year == null || row.section == null) continue
    if (!grouped.has(row.year)) grouped.set(row.year, [])
    grouped.get(row.year)!.push(row)
  }

  const progress: Record<string, 'untouched' | 'in_progress' | 'completed'> = {}
  const user = await getSessionUser()

  if (user) {
    const sessionsRows = await db
      .select({
        paperId: attemptSessions.paperId,
        status: attemptSessions.status,
      })
      .from(attemptSessions)
      .where(eq(attemptSessions.userId, user.id))

    for (const row of sessionsRows) {
      if (row.status === 'submitted') {
        progress[row.paperId] = 'completed'
      } else if (!progress[row.paperId]) {
        progress[row.paperId] = 'in_progress'
      }
    }
  }

  const years = Array.from(grouped.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, paperList]) => ({
      year,
      isNew: paperList.some(
        (paper) =>
          paper.publishedAt != null &&
          Date.now() - paper.publishedAt.getTime() < 30 * 24 * 60 * 60 * 1000,
      ),
      papers: [...paperList]
        .sort(
          (left, right) =>
            (sectionOrder.get(left.section as (typeof SECTIONS)[number]) ?? 999) -
            (sectionOrder.get(right.section as (typeof SECTIONS)[number]) ?? 999),
        )
        .map((paper) => ({
          id: paper.id,
          section: paper.section,
          isInteractive: paper.isInteractive,
          status: progress[paper.id] ?? 'untouched',
        })),
    }))

  return NextResponse.json({ years })
}
