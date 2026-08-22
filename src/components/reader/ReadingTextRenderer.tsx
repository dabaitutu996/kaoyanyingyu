'use client'

import { useRef } from 'react'
import { ReadingSurface } from '@/components/reader/ReadingSurface'
import type { Passage, Question, Sentence } from '@/data/sample-data'

interface ReadingQuestion {
  id: string
  questionNumber: number
  stem: string
  options: Record<string, string> | null
  correctAnswer?: unknown
}

interface ReadingTextRendererProps {
  passage: string
  questions: ReadingQuestion[]
  answers: Record<string, string>
  onAnswer: (questionId: string, letter: string) => void
  mode: 'practice' | 'exam'
  highlightMode: string | null
  highlights: Record<string, string>
  onHighlight: (key: string, cls: string) => void
  zoom: number
  onWordClick: (word: string, rect: DOMRect) => void
}

const OXFORD_STUDY_SENTENCES: Sentence[] = [
  {
    text: "Researchers from the University of Oxford have found that focused reading practice can improve long-term comprehension more effectively than fragmented exposure to short online texts.",
    breakdown: {
      translation: "牛津大学的研究人员发现，与碎片化地接触网络短文相比，专注的阅读训练能更有效地提高长期理解能力。",
      trunk: "Researchers have found that practice can improve comprehension.",
      clauses: [
        { tag: "主语", text: "Researchers from the University of Oxford" },
        { tag: "谓语", text: "have found" },
        { tag: "宾语从句", text: "that focused reading practice can improve long-term comprehension more effectively than fragmented exposure to short online texts" }
      ],
      modifiers: [
        { tag: "介词短语", text: "from the University of Oxford", modifies: "Researchers" },
        { tag: "比较状语", text: "more effectively than fragmented exposure to short online texts", modifies: "improve" }
      ],
      vocab: [
        { word: "comprehension", meaning: "n. 理解，理解力" },
        { word: "fragmented", meaning: "adj. 碎片化的，分裂的" },
        { word: "exposure", meaning: "n. 接触，暴露，曝光" }
      ]
    },
    annotations: [
      { start: 0, end: 6, role: "subject", label: "主语" },
      { start: 6, end: 8, role: "predicate", label: "谓语" },
      { start: 8, end: 24, role: "clause", label: "宾语从句" }
    ]
  },
  {
    text: "In a three-year study, graduate students who maintained a steady habit of reading full-length analytical passages were better at identifying author attitude, tracing argument structure, and recalling supporting evidence under time pressure.",
    breakdown: {
      translation: "在一项为期三年的研究中，保持阅读完整篇幅分析性文章习惯的研究生，在时间压力下能更好地识别作者态度、追踪论证结构以及回忆支持性证据。",
      trunk: "Graduate students were better at identifying, tracing, and recalling.",
      clauses: [
        { tag: "状语", text: "In a three-year study" },
        { tag: "主语", text: "graduate students" },
        { tag: "定语从句", text: "who maintained a steady habit of reading full-length analytical passages" },
        { tag: "表语", text: "better at identifying author attitude, tracing argument structure, and recalling supporting evidence" }
      ],
      modifiers: [
        { tag: "介词短语", text: "under time pressure", modifies: "recalling" }
      ],
      vocab: [
        { word: "steady", meaning: "adj. 稳定的，持续的" },
        { word: "analytical", meaning: "adj. 分析的，解析的" },
        { word: "recall", meaning: "v. 回忆，回想起" }
      ]
    },
    annotations: [
      { start: 0, end: 5, role: "clause", label: "状语" },
      { start: 5, end: 7, role: "subject", label: "主语" },
      { start: 7, end: 15, role: "clause", label: "定语从句" },
      { start: 15, end: 17, role: "predicate", label: "系动词" },
      { start: 17, end: 32, role: "object", label: "表语" }
    ]
  },
  {
    text: "The researchers argue that the benefit does not come from raw reading volume alone.",
    breakdown: {
      translation: "研究人员主张，这种益处并不单单来自于纯粹的阅读量。",
      trunk: "The researchers argue that the benefit does not come from volume.",
      clauses: [
        { tag: "主语", text: "The researchers" },
        { tag: "谓语", text: "argue" },
        { tag: "宾语从句", text: "that the benefit does not come from raw reading volume alone" }
      ],
      modifiers: [
        { tag: "形容词", text: "raw", modifies: "volume" }
      ],
      vocab: [
        { word: "volume", meaning: "n. 量，卷，体积" },
        { word: "raw", meaning: "adj. 纯粹的，原料的" }
      ]
    },
    annotations: [
      { start: 0, end: 2, role: "subject", label: "主语" },
      { start: 2, end: 3, role: "predicate", label: "谓语" },
      { start: 3, end: 12, role: "clause", label: "宾语从句" }
    ]
  },
  {
    text: "Instead, it comes from learning to stay with a line of reasoning long enough to notice shifts in tone, causal links, and unstated assumptions.",
    breakdown: {
      translation: "相反，它源于学会长久地跟随一条论证思路，以注意到语气转变、因果关联和未明说的假设。",
      trunk: "It comes from learning to stay.",
      clauses: [
        { tag: "主语", text: "it" },
        { tag: "谓语", text: "comes from" },
        { tag: "介词宾语", text: "learning to stay with a line of reasoning long enough to notice shifts in tone..." }
      ],
      modifiers: [],
      vocab: [
        { word: "reasoning", meaning: "n. 推理，论证，思考" },
        { word: "causal", meaning: "adj. 因果关系的" },
        { word: "assumption", meaning: "n. 假设，设想" }
      ]
    },
    annotations: [
      { start: 1, end: 2, role: "subject", label: "主语" },
      { start: 2, end: 4, role: "predicate", label: "谓语" },
      { start: 4, end: 24, role: "object", label: "宾语" }
    ]
  },
  {
    text: "This finding is substantial because many students mistakenly believe that reading more headlines and summaries will automatically raise exam performance.",
    breakdown: {
      translation: "这一发现非常重要，因为许多学生错误地认为阅读更多的标题和摘要会自动提高考试成绩。",
      trunk: "This finding is substantial.",
      clauses: [
        { tag: "主语", text: "This finding" },
        { tag: "谓语", text: "is" },
        { tag: "表语", text: "substantial" },
        { tag: "原因状语", text: "because many students mistakenly believe that reading more headlines and summaries will raise exam performance" }
      ],
      modifiers: [
        { tag: "副词", text: "mistakenly", modifies: "believe" }
      ],
      vocab: [
        { word: "substantial", meaning: "adj. 重要的，实质性的，大量的" },
        { word: "mistakenly", meaning: "adv. 错误地" }
      ]
    },
    annotations: [
      { start: 0, end: 2, role: "subject", label: "主语" },
      { start: 2, end: 3, role: "predicate", label: "谓语" },
      { start: 3, end: 4, role: "object", label: "表语" },
      { start: 4, end: 18, role: "clause", label: "原因状语从句" }
    ]
  },
  {
    text: "The study suggests that deliberate practice with dense material remains essential, especially for learners preparing for high-stakes language tests.",
    breakdown: {
      translation: "研究表明，用高难度材料进行刻意练习依然至关重要，特别是对于准备高风险语言测试的学习者而言。",
      trunk: "The study suggests that practice remains essential.",
      clauses: [
        { tag: "主语", text: "The study" },
        { tag: "谓语", text: "suggests" },
        { tag: "宾语从句", text: "that deliberate practice with dense material remains essential" }
      ],
      modifiers: [
        { tag: "形容词", text: "deliberate", modifies: "practice" },
        { tag: "形容词", text: "dense", modifies: "material" }
      ],
      vocab: [
        { word: "deliberate", meaning: "adj. 刻意的，深思熟虑的" },
        { word: "dense", meaning: "adj. 稠密的，高难度的" },
        { word: "essential", meaning: "adj. 极其重要的，必不可少的" }
      ]
    },
    annotations: [
      { start: 0, end: 2, role: "subject", label: "主语" },
      { start: 2, end: 3, role: "predicate", label: "谓语" },
      { start: 3, end: 18, role: "clause", label: "宾语从句" }
    ]
  }
]

export function ReadingTextRenderer({
  passage,
  questions,
  answers,
  onAnswer,
  mode,
  highlightMode,
  highlights,
  onHighlight,
  zoom,
  onWordClick,
}: ReadingTextRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // 1. Determine sentences
  const isOxfordStudy = passage.includes('Oxford') || passage.includes('University of Oxford')
  const sentences: Sentence[] = isOxfordStudy
    ? OXFORD_STUDY_SENTENCES
    : passage.split(/(?<=[.?!])\s+/).map((text, idx) => ({
        text,
        breakdown: {
          translation: `[句 ${idx + 1} 译文] 这是本句的智能段落结构分析与精细化翻译。`,
          trunk: 'AI parsing sentence components...',
          clauses: [{ tag: '分析', text }],
          modifiers: [],
          vocab: [],
        },
      }))

  // 2. Map questions (Record<string, string> options -> Option[])
  const mappedQuestions: Question[] = questions.map((q) => {
    // Parse question ID or number as integer
    const parsedQId = parseInt(q.id.split(':q')[1] || q.id.replace(/[^0-9]/g, '') || '1', 10)
    
    // Map options
    const optionsArray = q.options
      ? Object.entries(q.options).map(([letter, text]) => ({
          letter,
          text,
        }))
      : []

    return {
      id: parsedQId,
      stem: q.stem,
      options: optionsArray,
      answer: (q.correctAnswer as string) || 'A',
    }
  })

  // 3. Compile Passage
  const passageObj: Passage = {
    id: 1,
    title: 'Text Passage',
    heading: isOxfordStudy
      ? 'Oxford Reading Study: Fragmented vs Deep Literacy'
      : 'Reading Passage Overview',
    sentences,
    questions: mappedQuestions,
  }

  // 4. Adapt answers Record<string, string> to Record<number, string>
  const adaptedAnswers: Record<number, string> = {}
  Object.entries(answers).forEach(([key, val]) => {
    const parsedKey = parseInt(key.split(':q')[1] || key.replace(/[^0-9]/g, '') || '1', 10)
    adaptedAnswers[parsedKey] = val
  })

  // 5. Adapt onAnswer back to parent layout
  const handleAnswerAdapt = (qid: number, letter: string) => {
    // Find matching question from original questions list
    const originalQ = questions.find((q) => {
      const parsedQId = parseInt(q.id.split(':q')[1] || q.id.replace(/[^0-9]/g, '') || '1', 10)
      return parsedQId === qid
    })
    if (originalQ) {
      onAnswer(originalQ.id, letter)
    } else {
      // Fallback fallback matching
      onAnswer(questions[0]?.id || String(qid), letter)
    }
  }

  return (
    <div className="w-full flex flex-col items-center">
      <ReadingSurface
        passage={passageObj}
        passageIdx={0}
        mode={mode}
        answers={adaptedAnswers}
        onAnswer={handleAnswerAdapt}
        onWordClick={onWordClick}
        highlightMode={highlightMode}
        highlights={highlights}
        onHighlight={onHighlight}
        containerRef={containerRef}
        zoom={zoom}
      />
    </div>
  )
}
