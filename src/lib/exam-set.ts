export const EXAM_TYPES = ['english_1', 'english_2'] as const
export type ExamType = (typeof EXAM_TYPES)[number]

export const SECTIONS = [
  'reading_text_1',
  'reading_text_2',
  'reading_text_3',
  'reading_text_4',
  'cloze',
  'new_question',
  'translation',
  'writing',
] as const

export type Section = (typeof SECTIONS)[number]

export const INTERACTIVE_SECTIONS: Section[] = [
  'reading_text_1',
  'reading_text_2',
  'reading_text_3',
  'reading_text_4',
  'cloze',
  'new_question',
]

export const READING_SECTIONS: Section[] = [
  'reading_text_1',
  'reading_text_2',
  'reading_text_3',
  'reading_text_4',
]

export function examSetKey(year: number, examType: ExamType): string {
  return `${year}_${examType}`
}

export function parseExamSetKey(key: string): { year: number; examType: ExamType } | null {
  const match = key.match(/^(\d{4})_(english_[12])$/)
  if (!match) return null

  return {
    year: Number(match[1]),
    examType: match[2] as ExamType,
  }
}

export function sectionLabel(section: Section): string {
  const labels: Record<Section, string> = {
    reading_text_1: 'Text 1',
    reading_text_2: 'Text 2',
    reading_text_3: 'Text 3',
    reading_text_4: 'Text 4',
    cloze: '完形填空',
    new_question: '新题型',
    translation: '翻译',
    writing: '写作',
  }

  return labels[section]
}

export function isSection(value: string): value is Section {
  return SECTIONS.includes(value as Section)
}
