import { NextRequest, NextResponse } from 'next/server'
import { eq, sql } from 'drizzle-orm'
import { db } from '@/db/client'
import { attemptSessions, attempts, papers, questions } from '@/db/schema'
import {
  getDevPaperById,
  getDevQuestionsByPaperId,
  isDevFastMode,
  recordDevHistory,
} from '@/lib/dev-fast'
import { examSetKey, type ExamType } from '@/lib/exam-set'
import { getSessionUser } from '@/lib/session'

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const body = (await req.json().catch(() => null)) as
    | { paperId: string; answers: Record<string, string> }
    | null

  if (!body?.paperId || !body.answers) {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 })
  }

  if (isDevFastMode() && body.paperId.startsWith('official:')) {
    const paper = getDevPaperById(body.paperId)
    if (!paper) return NextResponse.json({ error: 'paper_not_found' }, { status: 404 })
    const questionRows = getDevQuestionsByPaperId(body.paperId)
    let correct = 0
    let wrong = 0
    for (const question of questionRows) {
      const selected = body.answers[question.id] || null
      const isCorrect =
        selected != null && JSON.stringify(question.correctAnswer) === JSON.stringify(selected)
      if (isCorrect) correct += 1
      else wrong += 1
    }
    recordDevHistory(user.id, paper, correct, wrong)
    return NextResponse.json({
      ok: true,
      sessionId: `dev:${Date.now()}`,
      correct,
      wrong,
      total: questionRows.length,
    })
  }

  const paper = (await db.select().from(papers).where(eq(papers.id, body.paperId)).limit(1))[0]
  if (!paper || !paper.year || !paper.examType) {
    return NextResponse.json({ error: 'paper_not_found' }, { status: 404 })
  }

  const questionRows = await db.select().from(questions).where(eq(questions.paperId, body.paperId))
  let correct = 0
  let wrong = 0

  const details = questionRows.map((question) => {
    const selected = body.answers[question.id] || null
    const isCorrect = selected != null && JSON.stringify(question.correctAnswer) === JSON.stringify(selected)
    if (isCorrect) correct += 1
    else wrong += 1

    return {
      questionId: question.id,
      selected,
      isCorrect,
    }
  })

  const session = (
    await db
      .insert(attemptSessions)
      .values({
        userId: user.id,
        paperId: body.paperId,
        examSetKey: examSetKey(paper.year, paper.examType as ExamType),
        status: 'submitted',
        startedAt: new Date(),
        submittedAt: new Date(),
        totalQuestions: questionRows.length,
        correctCount: correct,
        wrongCount: wrong,
      })
      .returning()
  )[0]

  if (details.length) {
    await db.insert(attempts).values(
      details.map((detail) => ({
        sessionId: session.id,
        userId: user.id,
        paperId: body.paperId,
        questionId: detail.questionId,
        selectedAnswer: detail.selected,
        isCorrect: detail.isCorrect,
      })),
    )
  }

  const today = new Date().toISOString().slice(0, 10)
  const completedArticles = paper.section?.startsWith('reading_text_') ? 1 : 0

  await db.execute(sql`
    INSERT INTO checkins (user_id, date, completed_articles, completed_papers, trigger_paper_id)
    VALUES (${user.id}, ${today}, ${completedArticles}, 0, ${body.paperId})
    ON CONFLICT (user_id, date) DO UPDATE SET
      completed_articles = checkins.completed_articles + ${completedArticles},
      trigger_paper_id = EXCLUDED.trigger_paper_id
  `)

  return NextResponse.json({
    ok: true,
    sessionId: session.id,
    correct,
    wrong,
    total: questionRows.length,
  })
}
