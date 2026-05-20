export function toWordbookCsv(
  rows: Array<{ word: string; note: string | null; sourceContext: string | null }>,
) {
  const header = 'word,note,sourceContext'
  const lines = rows.map((row) =>
    [row.word, row.note || '', row.sourceContext || '']
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(','),
  )
  return [header, ...lines].join('\n')
}

export function toWordbookTxt(
  rows: Array<{ word: string; note: string | null; sourceContext: string | null }>,
) {
  return rows
    .map((row) => [`word: ${row.word}`, row.note ? `note: ${row.note}` : '', row.sourceContext ? `context: ${row.sourceContext}` : ''].filter(Boolean).join('\n'))
    .join('\n\n')
}
