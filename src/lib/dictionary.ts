import { DICTIONARY } from "@/data/sample-data"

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
  source: "api" | "local"
  status: DictionaryStatus
}

interface FreeDictionaryDefinition {
  definition?: string
  example?: string
}

interface FreeDictionaryMeaning {
  partOfSpeech?: string
  definitions?: FreeDictionaryDefinition[]
}

interface FreeDictionaryEntry {
  word?: string
  phonetic?: string
  phonetics?: Array<{ text?: string; audio?: string }>
  meanings?: FreeDictionaryMeaning[]
}

const POS_MAP: Record<string, string> = {
  noun: "N",
  verbs: "V",
  verb: "V",
  adjective: "ADJ",
  adverb: "ADV",
  pronoun: "PRON",
  preposition: "PREP",
  conjunction: "CONJ",
  interjection: "INTJ",
  determiner: "DET",
  article: "ART",
  exclamation: "EXCL",
  abbreviation: "ABBR",
}

function abbreviatePos(pos: string): string {
  const lower = pos.toLowerCase()
  return POS_MAP[lower] || pos.toUpperCase().slice(0, 4)
}

async function fetchChineseTranslation(word: string): Promise<string> {
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|zh-CN`
    )
    if (!res.ok) return ""
    const data = await res.json()
    const text = data?.responseData?.translatedText
    if (!text || text.toLowerCase() === word.toLowerCase()) return ""
    return text
  } catch {
    return ""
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

export async function lookupDictionaryWord(word: string): Promise<DictionaryResult> {
  const normalized = word.toLowerCase().replace(/[^a-z'-]/g, "")
  if (!normalized) {
    return {
      word,
      phonetic: "",
      meanings: [],
      source: "local",
      status: "error",
    }
  }

  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(normalized)}`
    )

    if (!response.ok) {
      const fallback = localFallback(normalized)
      if (fallback) return fallback
      throw new Error(`Dictionary lookup failed: ${response.status}`)
    }

    const payload = (await response.json()) as FreeDictionaryEntry[]
    const first = payload[0]
    const phonetic =
      first?.phonetic || first?.phonetics?.find((p) => p.text)?.text || ""

    if (!first?.meanings?.length) {
      const fallback = localFallback(normalized)
      if (fallback) return fallback
      throw new Error("No meanings found")
    }

    const meanings: MeaningEntry[] = []
    for (const m of first.meanings) {
      if (!m.definitions?.length) continue
      const def = m.definitions[0]
      if (!def.definition) continue

      const pos = m.partOfSpeech || ""
      const posLabel = abbreviatePos(pos)
      const usage = def.definition.length > 80
        ? def.definition.slice(0, 80) + "..."
        : def.definition

      meanings.push({
        pos,
        posLabel,
        definition: def.definition,
        translation: "",
        usage,
      })
    }

    if (meanings.length === 0) {
      const fallback = localFallback(normalized)
      if (fallback) return fallback
      throw new Error("No valid definitions")
    }

    const translation = await fetchChineseTranslation(normalized)
    if (translation) {
      const parts = translation.split(/[，,;；]/).map((s) => s.trim()).filter(Boolean)
      for (let i = 0; i < meanings.length; i++) {
        meanings[i].translation = parts[i] || parts[0] || ""
      }
    }

    return {
      word: first.word || normalized,
      phonetic,
      meanings,
      source: "api",
      status: "success",
    }
  } catch {
    const fallback = localFallback(normalized)
    if (fallback) return fallback
    return {
      word: normalized,
      phonetic: "",
      meanings: [],
      source: "local",
      status: "error",
    }
  }
}
