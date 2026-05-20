import { createReadStream } from "node:fs"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { parse } from "csv-parse"
import dotenv from "dotenv"
import pg from "pg"

dotenv.config({ path: ".env.local" })
dotenv.config()

const { Client } = pg

const csvPath = resolve(process.cwd(), process.argv[2] || "data/ecdict.csv")
const schemaPath = resolve(process.cwd(), "db/dictionary-schema.sql")
const batchSize = Number(process.env.ECDICT_IMPORT_BATCH_SIZE || 1000)

function toInt(value) {
  if (value === undefined || value === null || value === "") return null
  const parsed = Number.parseInt(String(value), 10)
  return Number.isFinite(parsed) ? parsed : null
}

function toBool(value) {
  if (value === undefined || value === null || value === "") return false
  const normalized = String(value).trim().toLowerCase()
  return normalized === "1" || normalized === "true" || normalized === "yes"
}

function clean(value) {
  return value == null ? "" : String(value).trim()
}

function normalizeRow(row) {
  return {
    word: clean(row.word).toLowerCase(),
    phonetic: clean(row.phonetic),
    definition_en: clean(row.definition),
    translation_zh: clean(row.translation),
    pos: clean(row.pos),
    collins: toInt(row.collins),
    oxford: toBool(row.oxford),
    tag: clean(row.tag),
    bnc: toInt(row.bnc),
    frq: toInt(row.frq),
    exchange: clean(row.exchange),
    detail: row.detail ? row.detail : "{}",
    audio: clean(row.audio),
  }
}

async function flush(client, rows) {
  if (rows.length === 0) return 0

  const columns = [
    "word",
    "phonetic",
    "definition_en",
    "translation_zh",
    "pos",
    "collins",
    "oxford",
    "tag",
    "bnc",
    "frq",
    "exchange",
    "detail",
    "audio",
  ]

  const values = []
  const placeholders = rows.map((row, rowIndex) => {
    const base = rowIndex * columns.length
    values.push(...columns.map((column) => row[column]))
    return `(${columns.map((_, columnIndex) => `$${base + columnIndex + 1}`).join(", ")})`
  })

  await client.query(
    `
      INSERT INTO dictionary_entries (${columns.join(", ")})
      VALUES ${placeholders.join(", ")}
      ON CONFLICT (word) DO UPDATE SET
        phonetic = EXCLUDED.phonetic,
        definition_en = EXCLUDED.definition_en,
        translation_zh = EXCLUDED.translation_zh,
        pos = EXCLUDED.pos,
        collins = EXCLUDED.collins,
        oxford = EXCLUDED.oxford,
        tag = EXCLUDED.tag,
        bnc = EXCLUDED.bnc,
        frq = EXCLUDED.frq,
        exchange = EXCLUDED.exchange,
        detail = EXCLUDED.detail,
        audio = EXCLUDED.audio,
        source = 'ecdict',
        updated_at = now()
    `,
    values
  )

  return rows.length
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required. Put your Neon connection string in .env.local or the shell environment.")
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()

  try {
    const schema = await readFile(schemaPath, "utf8")
    await client.query(schema)

    let imported = 0
    let skipped = 0
    let batch = []

    const parser = createReadStream(csvPath).pipe(
      parse({
        columns: true,
        bom: true,
        skip_empty_lines: true,
        relax_column_count: true,
      })
    )

    for await (const rawRow of parser) {
      const row = normalizeRow(rawRow)
      if (!row.word) {
        skipped += 1
        continue
      }

      batch.push(row)
      if (batch.length >= batchSize) {
        imported += await flush(client, batch)
        batch = []
        console.log(`Imported ${imported.toLocaleString()} rows...`)
      }
    }

    imported += await flush(client, batch)
    console.log(`Done. Imported ${imported.toLocaleString()} rows. Skipped ${skipped.toLocaleString()} rows.`)
  } finally {
    await client.end()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
