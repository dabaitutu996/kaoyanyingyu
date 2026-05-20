import type { Section } from '@/lib/exam-set'

export function classifySection(text: string, fileName: string): Section {
  const source = `${fileName}\n${text}`.toLowerCase()

  if (source.includes('完形') || source.includes('cloze')) return 'cloze'
  if (source.includes('新题型') || source.includes('七选五') || source.includes('a.') && source.includes('g.')) {
    return 'new_question'
  }
  if (source.includes('翻译') || source.includes('translate the following')) return 'translation'
  if (source.includes('写作') || source.includes('write an essay') || source.includes('作文')) return 'writing'
  if (source.includes('text 4')) return 'reading_text_4'
  if (source.includes('text 3')) return 'reading_text_3'
  if (source.includes('text 2')) return 'reading_text_2'
  return 'reading_text_1'
}
