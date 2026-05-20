import { betterAuth } from 'better-auth'
import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { db } from '@/db/client'
import * as schema from '@/db/schema'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      user: schema.users,
      session: schema.sessions,
      verification: schema.verifications,
    },
  }),
  emailAndPassword: { enabled: false },
  user: {
    additionalFields: {
      phone: { type: 'string', required: false },
      wechatOpenid: { type: 'string', required: false },
      targetExam: { type: 'string', required: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,    // 30 天
    updateAge: 60 * 60 * 24,          // 每天刷新
  },
})

export type Session = typeof auth.$Infer.Session
