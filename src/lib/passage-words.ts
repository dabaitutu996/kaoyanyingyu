import type { Passage } from "@/data/sample-data"

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "have",
  "in",
  "is",
  "it",
  "its",
  "of",
  "on",
  "or",
  "that",
  "the",
  "their",
  "to",
  "with",
  "while",
])

export function normalizeDictionaryWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z'-]/g, "")
}

export function extractPassageWords(passage: Passage): string[] {
  const seen = new Set<string>()
  const words: string[] = []
  const text = [
    passage.heading,
    ...passage.sentences.map((sentence) => sentence.text),
    ...passage.questions.flatMap((question) => [
      question.stem,
      ...question.options.map((option) => option.text),
    ]),
  ].join(" ")

  for (const match of text.matchAll(/[A-Za-z][A-Za-z'-]*/g)) {
    const normalized = normalizeDictionaryWord(match[0])
    if (normalized.length <= 2 || STOP_WORDS.has(normalized) || seen.has(normalized)) {
      continue
    }
    seen.add(normalized)
    words.push(normalized)
  }

  return words
}
