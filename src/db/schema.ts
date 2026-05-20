import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  boolean,
  integer,
  jsonb,
  text,
  date,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  phone: varchar('phone', { length: 20 }).unique(),
  wechatOpenid: varchar('wechat_openid', { length: 64 }).unique(),
  wechatUnionid: varchar('wechat_unionid', { length: 64 }),
  nickname: varchar('nickname', { length: 50 }),
  avatarUrl: text('avatar_url'),
  targetExam: varchar('target_exam', { length: 10 }),  // english_1 / english_2
  targetYear: integer('target_year'),
  emailVerified: boolean('email_verified').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  ipAddress: varchar('ip_address', { length: 64 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const verifications = pgTable('verifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  identifier: varchar('identifier', { length: 255 }).notNull(),  // phone or email
  value: varchar('value', { length: 10 }).notNull(),             // sms code
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const memberships = pgTable('memberships', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  tier: varchar('tier', { length: 20 }).notNull().default('free'),  // free / monthly / yearly
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amountCents: integer('amount_cents').notNull(),
  tier: varchar('tier', { length: 20 }).notNull(),
  wechatTransactionId: varchar('wechat_transaction_id', { length: 64 }),
  status: varchar('status', { length: 20 }).notNull().default('pending'), // pending/paid/refunded
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  paidAt: timestamp('paid_at', { withTimezone: true }),
})

export const papers = pgTable(
  'papers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    ownerUserId: uuid('owner_user_id').references(() => users.id, { onDelete: 'cascade' }),
    source: varchar('source', { length: 20 }).notNull(), // official / user_upload
    title: varchar('title', { length: 200 }).notNull(),
    year: integer('year'),
    examType: varchar('exam_type', { length: 10 }),       // english_1 / english_2
    section: varchar('section', { length: 20 }),          // reading_text_1..4 / cloze / new_question / translation / writing
    originalFileUrl: text('original_file_url'),
    parsedData: jsonb('parsed_data'),
    parseStatus: varchar('parse_status', { length: 20 }).notNull().default('ready'),
    parseMethod: varchar('parse_method', { length: 20 }),
    isInteractive: boolean('is_interactive').notNull().default(true),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    yearExamSectionIdx: index('papers_year_exam_section_idx').on(t.year, t.examType, t.section),
  })
)

export const questions = pgTable(
  'questions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
    questionNumber: integer('question_number').notNull(),
    questionType: varchar('question_type', { length: 20 }).notNull(),
    stem: text('stem').notNull(),
    options: jsonb('options'),
    correctAnswer: jsonb('correct_answer'),
    explanation: text('explanation'),
    positionAnchor: jsonb('position_anchor'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    paperQuestionNumberUnique: uniqueIndex('questions_paper_qnum_unique').on(t.paperId, t.questionNumber),
  })
)

export const attemptSessions = pgTable(
  'attempt_sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
    examSetKey: varchar('exam_set_key', { length: 50 }).notNull(),  // e.g. "2024_english_1"
    status: varchar('status', { length: 20 }).notNull().default('in_progress'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
    totalQuestions: integer('total_questions'),
    correctCount: integer('correct_count'),
    wrongCount: integer('wrong_count'),
    durationSeconds: integer('duration_seconds'),
  },
  (t) => ({
    userExamSetSubmittedIdx: index('att_sessions_user_set_submitted_idx').on(
      t.userId, t.examSetKey, t.submittedAt,
    ),
  })
)

export const attempts = pgTable('attempts', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').notNull().references(() => attemptSessions.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
  questionId: uuid('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  selectedAnswer: jsonb('selected_answer'),
  isCorrect: boolean('is_correct'),
  durationSeconds: integer('duration_seconds'),
  attemptedAt: timestamp('attempted_at', { withTimezone: true }).notNull().defaultNow(),
})

export const annotations = pgTable('annotations', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 20 }).notNull(),  // highlight / note / handwriting
  anchor: jsonb('anchor').notNull(),
  content: text('content'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const wordbookEntries = pgTable(
  'wordbook_entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    word: varchar('word', { length: 100 }).notNull(),
    sourcePaperId: uuid('source_paper_id').references(() => papers.id, { onDelete: 'set null' }),
    sourceContext: text('source_context'),
    note: text('note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userWordUnique: uniqueIndex('wordbook_user_word_unique').on(t.userId, t.word),
  })
)

export const uploadQuotaLog = pgTable('upload_quota_log', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  paperId: uuid('paper_id').notNull().references(() => papers.id, { onDelete: 'cascade' }),
  month: varchar('month', { length: 7 }).notNull(),  // YYYY-MM
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const checkinSettings = pgTable('checkin_settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  dailyTargetType: varchar('daily_target_type', { length: 20 }).notNull(), // article / paper
  dailyTargetCount: integer('daily_target_count').notNull().default(1),
  targetDate: date('target_date').notNull(),
  challengeName: varchar('challenge_name', { length: 50 }),
  enabled: boolean('enabled').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const checkins = pgTable(
  'checkins',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    date: date('date').notNull(),
    completedArticles: integer('completed_articles').notNull().default(0),
    completedPapers: integer('completed_papers').notNull().default(0),
    triggerPaperId: uuid('trigger_paper_id').references(() => papers.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userDateUnique: uniqueIndex('checkins_user_date_unique').on(t.userId, t.date),
  })
)
