import dotenv from 'dotenv'
import pg from 'pg'

dotenv.config({ path: '.env.local' })
dotenv.config()

const { Pool } = pg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const SECTIONS = [
  ['reading_text_1', true],
  ['reading_text_2', true],
  ['reading_text_3', true],
  ['reading_text_4', true],
  ['cloze', true],
  ['new_question', true],
  ['translation', false],
  ['writing', false],
]

async function seedYearExam(year, examType) {
  for (const [section, isInteractive] of SECTIONS) {
    await pool.query(
      `INSERT INTO papers (
        source,
        title,
        year,
        exam_type,
        section,
        parse_status,
        parse_method,
        is_interactive,
        published_at
      ) VALUES ('official', $1, $2, $3, $4, 'ready', 'manual_seed', $5, $6)`,
      [`${year} ${examType} ${section}`, year, examType, section, isInteractive, new Date(`${year}-12-22`)],
    )
  }
}

async function main() {
  await pool.query("DELETE FROM papers WHERE source = 'official'")

  for (const year of [2024, 2023, 2022, 2021, 2020]) {
    for (const examType of ['english_1', 'english_2']) {
      await seedYearExam(year, examType)
    }
  }

  console.log('seeded')
  await pool.end()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
