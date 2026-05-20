export interface ParsedQuestionInput {
  questionNumber: number
  questionType: string
  stem: string
  options: Record<string, string> | null
  correctAnswer: unknown
  positionAnchor?: Record<string, unknown> | null
}

export interface ParsedPaperInput {
  title?: string
  section: string
  parsedData: {
    passage?: string
    candidates?: Record<string, string>
    referenceText?: string
    rawText?: string
  }
  questions: ParsedQuestionInput[]
  parseMethod: string
}
