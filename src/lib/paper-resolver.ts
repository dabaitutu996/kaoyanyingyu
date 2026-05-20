import { and, eq, isNull } from 'drizzle-orm'
import { db } from '@/db/client'
import { papers } from '@/db/schema'
import { isDevFastMode, resolveDevPaperByUrl } from '@/lib/dev-fast'
import { isSection } from '@/lib/exam-set'

export async function resolvePaperByUrl(year: string, examUrlSeg: string, section: string) {
  if (isDevFastMode()) {
    return resolveDevPaperByUrl(year, examUrlSeg, section)
  }

  const yearNumber = Number(year)
  if (!Number.isFinite(yearNumber) || !isSection(section)) return null

  const examType = examUrlSeg.replace('english-', 'english_')
  if (examType !== 'english_1' && examType !== 'english_2') return null

  const row = (
    await db
      .select()
      .from(papers)
      .where(
        and(
          eq(papers.year, yearNumber),
          eq(papers.examType, examType),
          eq(papers.section, section),
          eq(papers.source, 'official'),
          isNull(papers.ownerUserId),
        ),
      )
      .limit(1)
  )[0]

  return row ?? null
}
