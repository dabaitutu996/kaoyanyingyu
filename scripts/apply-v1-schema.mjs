import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import dotenv from 'dotenv'
import pg from 'pg'

dotenv.config({ path: '.env.local' })
dotenv.config()

const { Client } = pg

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required')
  }

  const sqlPath = resolve(process.cwd(), 'src/db/migrations/0000_needy_masque.sql')
  const sql = await readFile(sqlPath, 'utf8')
  const statements = sql
    .split('--> statement-breakpoint')
    .map((statement) => statement.trim())
    .filter(Boolean)

  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()

  try {
    await client.query('CREATE EXTENSION IF NOT EXISTS pgcrypto')
    for (const statement of statements) {
      await client.query(statement)
    }
    console.log('schema applied')
  } finally {
    await client.end()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
