import type { ParsedQuestionInput } from '@/lib/parser/types'

export function normalizeWhitespace(text: string) {
  return text.replace(/\r\n/g, '\n').replace(/\t/g, ' ').trim()
}

export function extractCandidates(text: string) {
  const candidates: Record<string, string> = {}
  const regex = /(?:^|\n)\s*([A-G])\.\s*([^\n]+)/g

  for (const match of text.matchAll(regex)) {
    candidates[match[1]] = match[2].trim()
  }

  return candidates
}

export function extractQuestionBlocks(text: string) {
  const regex = /(?:^|\n)\s*(\d{1,2})\.\s*([\s\S]*?)(?=(?:\n\s*\d{1,2}\.\s)|$)/g
  return [...text.matchAll(regex)].map((match) => ({
    number: Number(match[1]),
    body: match[2].trim(),
  }))
}

export function parseOptionsFromBlock(block: string) {
  const options: Record<string, string> = {}
  const regex = /(?:^|\n)\s*([A-G])\.\s*([\s\S]*?)(?=(?:\n\s*[A-G]\.\s)|$)/g

  for (const match of block.matchAll(regex)) {
    options[match[1]] = match[2].trim()
  }

  return Object.keys(options).length ? options : null
}

export function splitStemAndOptions(block: string) {
  const optionStart = block.search(/(?:^|\n)\s*[A-G]\.\s+/m)
  if (optionStart === -1) {
    return {
      stem: block.trim(),
      options: null,
    }
  }

  const stem = block.slice(0, optionStart).trim()
  const optionBlock = block.slice(optionStart).trim()

  return {
    stem,
    options: parseOptionsFromBlock(optionBlock),
  }
}

export function parseMultipleChoiceQuestions(text: string, questionType: string): ParsedQuestionInput[] {
  return extractQuestionBlocks(text).map((block) => {
    const parsed = splitStemAndOptions(block.body)
    return {
      questionNumber: block.number,
      questionType,
      stem: parsed.stem || `Question ${block.number}`,
      options: parsed.options,
      correctAnswer: null,
    }
  })
}
