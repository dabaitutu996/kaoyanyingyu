import { DICTIONARY } from "@/data/sample-data"
import { normalizeDictionaryWord } from "@/lib/passage-words"

export type DictionaryStatus = "idle" | "loading" | "success" | "fallback" | "error"

export interface MeaningEntry {
  pos: string
  posLabel: string
  definition: string
  translation: string
  usage: string
}

export interface DictionaryResult {
  word: string
  phonetic: string
  meanings: MeaningEntry[]
  source: "api" | "local" | "ecdict"
  status: DictionaryStatus
}

export interface DictionaryApiEntry {
  word: string
  phonetic: string
  translation: string
  definition: string
  pos: string
  tag: string
  exchange: string
  source: string
}

interface BatchDictionaryResponse {
  entries: Record<string, DictionaryApiEntry>
  missing: string[]
}

function firstLine(value: string): string {
  return value.split("\n").map((line) => line.trim()).find(Boolean) || ""
}

function posFromTranslation(translation: string): string {
  const match = translation.match(/(^|\n)\s*([a-z]+)\./i)
  return match?.[2]?.toUpperCase() || ""
}

function entryToResult(entry: DictionaryApiEntry): DictionaryResult {
  const posLabel = entry.pos.toUpperCase() || posFromTranslation(entry.translation)
  const translation = firstLine(entry.translation)
  const definition = firstLine(entry.definition)

  return {
    word: entry.word,
    phonetic: entry.phonetic,
    meanings: [
      {
        pos: entry.pos,
        posLabel,
        definition,
        translation,
        usage: definition.length > 80 ? definition.slice(0, 80) + "..." : definition,
      },
    ],
    source: "ecdict",
    status: "success",
  }
}

function localFallback(word: string): DictionaryResult | null {
  const local = DICTIONARY[word]
  if (!local) return null
  return {
    word,
    phonetic: local.phonetic,
    meanings: [
      {
        pos: "N",
        posLabel: "N",
        definition: local.meaning,
        translation: local.meaning,
        usage: "",
      },
    ],
    source: "local",
    status: "fallback",
  }
}

function emptyResult(word: string): DictionaryResult {
  return {
    word,
    phonetic: "",
    meanings: [],
    source: "local",
    status: "error",
  }
}

export async function fetchDictionaryBatch(words: string[]): Promise<Record<string, DictionaryResult>> {
  const uniqueWords = Array.from(
    new Set(words.map(normalizeDictionaryWord).filter((word) => word.length > 0))
  )

  if (uniqueWords.length === 0) return {}

  const response = await fetch("/api/dictionary/batch", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ words: uniqueWords }),
  })

  if (!response.ok) {
    throw new Error(`Dictionary batch lookup failed: ${response.status}`)
  }

  const payload = (await response.json()) as BatchDictionaryResponse
  const results: Record<string, DictionaryResult> = {}

  for (const [word, entry] of Object.entries(payload.entries || {})) {
    results[word] = entryToResult(entry)
  }

  return results
}

export async function lookupDictionaryWord(word: string): Promise<DictionaryResult> {
  const normalized = normalizeDictionaryWord(word)
  if (!normalized) return emptyResult(word)

  try {
    const batch = await fetchDictionaryBatch([normalized])
    const result = batch[normalized]
    if (result) return result

    const fallback = localFallback(normalized)
    if (fallback) return fallback
    return emptyResult(normalized)
  } catch {
    const fallback = localFallback(normalized)
    if (fallback) return fallback
    return emptyResult(normalized)
  }
}
