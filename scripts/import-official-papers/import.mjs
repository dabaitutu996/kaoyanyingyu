import fs from 'node:fs/promises'
import path from 'node:path'
import dotenv from 'dotenv'
import pg from 'pg'

dotenv.config({ path: '.env.local' })
dotenv.config()

const { Pool } = pg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const dataDir = path.resolve('scripts/import-official-papers/data')

async function importFile(filePath) {
  const raw = await fs.readFile(filePath, 'utf8')
  const payload = JSON.parse(raw)

  const paperRow = (
    await pool.query(
      `SELECT id
       FROM papers
       WHERE source = 'official'
         AND year = $1
         AND exam_type = $2
         AND section = $3
       LIMIT 1`,
      [payload.year, payload.examType, payload.section],
    )
  ).rows[0]

  let paperId = paperRow?.id
  if (!paperId) {
    paperId = (
      await pool.query(
        `INSERT INTO papers (
          source, title, year, exam_type, section, parsed_data, parse_status, parse_method, is_interactive, published_at
        ) VALUES ('official', $1, $2, $3, $4, $5, 'ready', 'manual_import', $6, NOW())
        RETURNING id`,
        [
          payload.title,
          payload.year,
          payload.examType,
          payload.section,
          JSON.stringify(payload.parsedData),
          payload.isInteractive,
        ],
      )
    ).rows[0].id
  } else {
    await pool.query(
      `UPDATE papers
       SET title = $1,
           parsed_data = $2,
           parse_status = 'ready',
           parse_method = 'manual_import',
           is_interactive = $3,
           updated_at = NOW()
       WHERE id = $4`,
      [payload.title, JSON.stringify(payload.parsedData), payload.isInteractive, paperId],
    )
  }

  await pool.query(`DELETE FROM questions WHERE paper_id = $1`, [paperId])
  for (const question of payload.questions) {
    await pool.query(
      `INSERT INTO questions (paper_id, question_number, question_type, stem, options, correct_answer)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        paperId,
        question.questionNumber,
        question.questionType,
        question.stem,
        JSON.stringify(question.options),
        JSON.stringify(question.correctAnswer),
      ],
    )
  }

  console.log(`imported ${path.basename(filePath)}`)
}

async function main() {
  const files = (await fs.readdir(dataDir))
    .filter((file) => file.endsWith('.json') && file !== 'template.json')
    .sort()

  for (const file of files) {
    await importFile(path.join(dataDir, file))
  }

  await pool.end()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
