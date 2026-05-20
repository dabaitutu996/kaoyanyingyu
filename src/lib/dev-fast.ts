import { cookies } from 'next/headers'
import { examSetKey, SECTIONS, type ExamType, type Section } from '@/lib/exam-set'

export interface DevUser {
  id: string
  phone: string
  nickname: string | null
  targetExam: ExamType | null
  targetYear: number | null
}

interface DevPaper {
  id: string
  source: 'official'
  title: string
  year: number
  examType: ExamType
  section: Section
  isInteractive: boolean
  parsedData: {
    passage?: string
    candidates?: Record<string, string>
    referenceText?: string
  } | null
}

interface DevQuestion {
  id: string
  paperId: string
  questionNumber: number
  questionType: string
  stem: string
  options: Record<string, string> | null
  correctAnswer: unknown
}

interface DevCheckinSetting {
  id: string
  challengeName: string | null
  dailyTargetType: string
  dailyTargetCount: number
}

interface DevHistoryItem {
  examSetKey: string
  paperId: string
  paperTitle: string
  section: string
  submittedAt: string
  correct: number
  wrong: number
}

const DEV_USER_COOKIE = 'dev_user'
const CHECKIN_SETTINGS = new Map<string, DevCheckinSetting[]>()
const DEV_HISTORY = new Map<string, DevHistoryItem[]>()

export function isDevFastMode() {
  return process.env.NODE_ENV !== 'production' && process.env.DISABLE_DEV_FAST_PATH !== 'true'
}

function paperId(year: number, examType: ExamType, section: Section) {
  return `official:${year}:${examType}:${section}`
}

function questionId(year: number, examType: ExamType, section: Section, n: number) {
  return `${paperId(year, examType, section)}:q${n}`
}

const SAMPLE_TEXT_2024_E1_T1 = {
  passage:
    'Researchers from the University of Oxford have found that focused reading practice can improve long-term comprehension more effectively than fragmented exposure to short online texts. In a three-year study, graduate students who maintained a steady habit of reading full-length analytical passages were better at identifying author attitude, tracing argument structure, and recalling supporting evidence under time pressure. The researchers argue that the benefit does not come from raw reading volume alone. Instead, it comes from learning to stay with a line of reasoning long enough to notice shifts in tone, causal links, and unstated assumptions. This finding is substantial because many students mistakenly believe that reading more headlines and summaries will automatically raise exam performance. The study suggests that deliberate practice with dense material remains essential, especially for learners preparing for high-stakes language tests.',
  questions: [
    {
      questionNumber: 21,
      questionType: 'single_choice',
      stem: 'According to the passage, what improves long-term comprehension most effectively?',
      options: {
        A: 'Fragmented exposure to online summaries',
        B: 'Focused practice with full-length analytical passages',
        C: 'Frequent vocabulary memorization drills',
        D: 'Random reading under time pressure',
      },
      correctAnswer: 'B',
    },
    {
      questionNumber: 22,
      questionType: 'single_choice',
      stem: 'What were the graduate students better at after maintaining a steady reading habit?',
      options: {
        A: 'Predicting future research topics',
        B: 'Writing original academic papers',
        C: 'Identifying attitude and tracing argument structure',
        D: 'Translating literary works quickly',
      },
      correctAnswer: 'C',
    },
    {
      questionNumber: 23,
      questionType: 'single_choice',
      stem: "The researchers believe the main benefit comes from readers' ability to ___.",
      options: {
        A: 'cover a larger number of texts',
        B: 'stay with a line of reasoning long enough',
        C: 'avoid unfamiliar vocabulary',
        D: 'memorize evidence word by word',
      },
      correctAnswer: 'B',
    },
    {
      questionNumber: 24,
      questionType: 'single_choice',
      stem: 'The word "substantial" in Paragraph 1 is closest in meaning to ___.',
      options: {
        A: 'temporary',
        B: 'obvious',
        C: 'significant',
        D: 'unrelated',
      },
      correctAnswer: 'C',
    },
    {
      questionNumber: 25,
      questionType: 'single_choice',
      stem: 'What does the study suggest for learners preparing for high-stakes language tests?',
      options: {
        A: 'Headline reading is enough',
        B: 'Dense material practice remains essential',
        C: 'Only speed reading matters',
        D: 'Summaries are more valuable than arguments',
      },
      correctAnswer: 'B',
    },
  ],
}

function buildPaper(year: number, examType: ExamType, section: Section): DevPaper {
  const id = paperId(year, examType, section)
  const examLabel = examType === 'english_1' ? '英语一' : '英语二'

  if (year === 2024 && examType === 'english_1' && section === 'reading_text_1') {
    return {
      id,
      source: 'official',
      title: `${year} ${examLabel} Text 1`,
      year,
      examType,
      section,
      isInteractive: true,
      parsedData: { passage: SAMPLE_TEXT_2024_E1_T1.passage },
    }
  }

  const genericPassage = `${year} ${examLabel} ${section} 的开发预览数据。当前本地预览优先保证速度和页面可看性，正式内容后续再接真实数据库与完整真题。`

  return {
    id,
    source: 'official',
    title: `${year} ${examLabel} ${section}`,
    year,
    examType,
    section,
    isInteractive: section !== 'translation' && section !== 'writing',
    parsedData: {
      passage: genericPassage,
      referenceText:
        section === 'translation' || section === 'writing'
          ? '这里是开发预览用参考内容。'
          : undefined,
    },
  }
}

function buildQuestions(paper: DevPaper): DevQuestion[] {
  if (
    paper.year === 2024 &&
    paper.examType === 'english_1' &&
    paper.section === 'reading_text_1'
  ) {
    return SAMPLE_TEXT_2024_E1_T1.questions.map((question) => ({
      id: questionId(paper.year, paper.examType, paper.section, question.questionNumber),
      paperId: paper.id,
      ...question,
    }))
  }

  if (!paper.isInteractive) return []

  return [
    {
      id: questionId(paper.year, paper.examType, paper.section, 1),
      paperId: paper.id,
      questionNumber: 1,
      questionType: 'single_choice',
      stem: '这是开发预览题，用于验证页面速度和交互。',
      options: {
        A: '继续预览',
        B: '返回首页',
        C: '切换年份',
        D: '查看其他 section',
      },
      correctAnswer: 'A',
    },
  ]
}

function getAllPapers() {
  const papers: DevPaper[] = []
  for (const year of [2024, 2023, 2022, 2021, 2020]) {
    for (const examType of ['english_1', 'english_2'] as const) {
      for (const section of SECTIONS) {
        papers.push(buildPaper(year, examType, section))
      }
    }
  }
  return papers
}

const DEV_PAPERS = getAllPapers()
const DEV_QUESTIONS = new Map(DEV_PAPERS.map((paper) => [paper.id, buildQuestions(paper)]))

export function getDevPapersByExamType(examType: ExamType) {
  return DEV_PAPERS.filter((paper) => paper.examType === examType)
}

export function getDevPaperById(id: string) {
  return DEV_PAPERS.find((paper) => paper.id === id) ?? null
}

export function getDevQuestionsByPaperId(id: string) {
  return DEV_QUESTIONS.get(id) ?? []
}

export function resolveDevPaperByUrl(year: string, examUrlSeg: string, section: string) {
  const yearNumber = Number(year)
  const examType = examUrlSeg.replace('english-', 'english_') as ExamType
  return DEV_PAPERS.find(
    (paper) =>
      paper.year === yearNumber && paper.examType === examType && paper.section === section,
  ) ?? null
}

export function serializeDevUser(user: DevUser) {
  return encodeURIComponent(JSON.stringify(user))
}

export function parseDevUser(value: string | undefined) {
  if (!value) return null
  try {
    return JSON.parse(decodeURIComponent(value)) as DevUser
  } catch {
    return null
  }
}

export async function getDevUserFromCookies() {
  const value = (await cookies()).get(DEV_USER_COOKIE)?.value
  return parseDevUser(value)
}

export function getDevUserCookieName() {
  return DEV_USER_COOKIE
}

export function buildDevUser(phone: string, targetExam: ExamType | null = null): DevUser {
  return {
    id: `dev:${phone}`,
    phone,
    nickname: null,
    targetExam,
    targetYear: null,
  }
}

export function getDevCheckinSettings(userId: string) {
  return CHECKIN_SETTINGS.get(userId) ?? []
}

export function setDevCheckinSetting(userId: string, setting: DevCheckinSetting) {
  CHECKIN_SETTINGS.set(userId, [setting])
}

export function getDevHistory(userId: string) {
  return DEV_HISTORY.get(userId) ?? []
}

export function recordDevHistory(userId: string, paper: DevPaper, correct: number, wrong: number) {
  const items = DEV_HISTORY.get(userId) ?? []
  items.unshift({
    examSetKey: examSetKey(paper.year, paper.examType),
    paperId: paper.id,
    paperTitle: paper.title,
    section: paper.section,
    submittedAt: new Date().toISOString(),
    correct,
    wrong,
  })
  DEV_HISTORY.set(userId, items.slice(0, 20))
}

export function getDevTodaySummary(userId: string) {
  const today = new Date().toISOString().slice(0, 10)
  const done = (DEV_HISTORY.get(userId) ?? []).filter((item) => item.submittedAt.slice(0, 10) === today)
  return {
    completedArticles: done.length,
    completedPapers: 0,
    isDone: done.length > 0,
  }
}
