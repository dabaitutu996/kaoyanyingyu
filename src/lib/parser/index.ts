import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { papers, questions } from '@/db/schema'
import { downloadToBuffer } from '@/lib/r2'
import { classifySection } from '@/lib/parser/classify'
import { extractText } from '@/lib/parser/extract-text'
import {
  extractCandidates,
  normalizeWhitespace,
  parseMultipleChoiceQuestions,
} from '@/lib/parser/regex-rules'
import type { ParsedPaperInput } from '@/lib/parser/types'

function buildParsedPaper(rawText: string, fileName: string): ParsedPaperInput {
  const text = normalizeWhitespace(rawText)
  const section = classifySection(text, fileName)
  const title = fileName.replace(/\.[^.]+$/, '')

  if (section === 'translation' || section === 'writing') {
    return {
      title,
      section,
      parsedData: { passage: text, rawText: text },
      questions: [],
      parseMethod: 'regex',
    }
  }

  if (section === 'new_question') {
    const candidates = extractCandidates(text)
    const questions = parseMultipleChoiceQuestions(text, 'seven_choose_five')
    return {
      title,
      section,
      parsedData: { passage: text, candidates, rawText: text },
      questions,
      parseMethod: 'regex',
    }
  }

  const questions = parseMultipleChoiceQuestions(
    text,
    section === 'cloze' ? 'cloze_choice' : 'single_choice',
  )

  let passage = text
  const firstQuestionIndex = text.search(/(?:^|\n)\s*\d{1,2}\.\s/m)
  if (firstQuestionIndex > 0) {
    passage = text.slice(0, firstQuestionIndex).trim()
  }

  return {
    title,
    section,
    parsedData: {
      passage: passage || text,
      rawText: text,
    },
    questions,
    parseMethod: 'regex',
  }
}

export async function parsePaper(paperId: string) {
  const paper = (await db.select().from(papers).where(eq(papers.id, paperId)).limit(1))[0]
  if (!paper || !paper.originalFileUrl) {
    throw new Error('paper_or_file_not_found')
  }

  await db
    .update(papers)
    .set({
      parseStatus: 'parsing',
      updatedAt: new Date(),
    })
    .where(eq(papers.id, paperId))

  try {
    const buffer = await downloadToBuffer(paper.originalFileUrl)
    const { text, method } = await extractText({
      buffer,
      mimeType: null,
      fileName: paper.title,
    })

    const parsed = buildParsedPaper(text, paper.title)

    await db
      .update(papers)
      .set({
        title: parsed.title || paper.title,
        section: parsed.section,
        parsedData: parsed.parsedData,
        parseStatus: 'ready',
        parseMethod: method === 'image_ocr' ? 'ocr' : parsed.parseMethod,
        updatedAt: new Date(),
      })
      .where(eq(papers.id, paperId))

    await db.delete(questions).where(eq(questions.paperId, paperId))
    if (parsed.questions.length) {
      await db.insert(questions).values(
        parsed.questions.map((question) => ({
          paperId,
          questionNumber: question.questionNumber,
          questionType: question.questionType,
          stem: question.stem,
          options: question.options,
          correctAnswer: question.correctAnswer,
          positionAnchor: question.positionAnchor ?? null,
        })),
      )
    }
  } catch (error) {
    await db
      .update(papers)
      .set({
        parseStatus: 'failed',
        parsedData: {
          ...(paper.parsedData as Record<string, unknown> | null),
          error: error instanceof Error ? error.message : 'parse_failed',
        },
        updatedAt: new Date(),
      })
      .where(eq(papers.id, paperId))

    throw error
  }
}
