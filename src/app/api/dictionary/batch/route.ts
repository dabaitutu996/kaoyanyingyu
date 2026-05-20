import { NextRequest, NextResponse } from 'next/server'
import { sql } from 'drizzle-orm'
import { db } from '@/db/client'

const MAX_BATCH = Number(process.env.DICTIONARY_BATCH_LIMIT || 500)

function normalize(word: string) {
  return String(word || '')
    .toLowerCase()
    .replace(/[^a-z'-]/g, '')
}

function uniqueWords(value: unknown) {
  const list = Array.isArray(value) ? value : []
  const seen = new Set<string>()
  const output: string[] = []

  for (const item of list) {
    const normalized = normalize(String(item))
    if (!normalized || seen.has(normalized)) continue
    seen.add(normalized)
    output.push(normalized)
    if (output.length >= MAX_BATCH) break
  }

  return output
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  const words = uniqueWords(body.words)

  if (!words.length) {
    return NextResponse.json({ entries: {}, missing: [] })
  }

  const result = await db.execute(sql`
    SELECT word, phonetic, translation_zh, definition_en, pos, tag, exchange, source
    FROM dictionary_entries
    WHERE word = ANY(${words}::text[])
  `)

  const entries: Record<string, unknown> = {}

  for (const row of result.rows as Array<{
    word: string
    phonetic: string | null
    translation_zh: string | null
    definition_en: string | null
    pos: string | null
    tag: string | null
    exchange: string | null
    source: string | null
  }>) {
    entries[row.word] = {
      word: row.word,
      phonetic: row.phonetic || '',
      translation: row.translation_zh || '',
      definition: row.definition_en || '',
      pos: row.pos || '',
      tag: row.tag || '',
      exchange: row.exchange || '',
      source: row.source || 'ecdict',
    }
  }

  return NextResponse.json({
    entries,
    missing: words.filter((word) => !(word in entries)),
  })
}
