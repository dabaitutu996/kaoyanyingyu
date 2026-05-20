import mammoth from 'mammoth'
import { PDFParse } from 'pdf-parse'
import { ocrImage } from '@/lib/ocr'

interface ExtractTextInput {
  buffer: Buffer
  mimeType: string | null
  fileName: string
}

export async function extractText({ buffer, mimeType, fileName }: ExtractTextInput) {
  const lowerFile = fileName.toLowerCase()
  const type = mimeType || ''

  if (
    type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    lowerFile.endsWith('.docx')
  ) {
    const result = await mammoth.extractRawText({ buffer })
    return { text: result.value, method: 'docx_text' }
  }

  if (type === 'application/pdf' || lowerFile.endsWith('.pdf')) {
    const parser = new PDFParse({ data: buffer })
    const result = await parser.getText()
    await parser.destroy()
    return { text: result.text, method: 'pdf_text' }
  }

  if (type.startsWith('image/') || /\.(png|jpg|jpeg)$/i.test(lowerFile)) {
    const text = await ocrImage(buffer)
    return { text, method: 'image_ocr' }
  }

  return { text: buffer.toString('utf8'), method: 'plain_text' }
}
