import { eq, sql } from 'drizzle-orm'
import { db } from '@/db/client'
import { memberships, uploadQuotaLog } from '@/db/schema'

export const FREE_MONTHLY_UPLOAD_QUOTA = 5

export async function getUploadQuota(userId: string) {
  const month = new Date().toISOString().slice(0, 7)
  const usedRow = (
    await db.execute(
      sql`SELECT COUNT(*)::int AS c FROM upload_quota_log WHERE user_id = ${userId} AND month = ${month}`,
    )
  ).rows[0] as { c: number }

  const membership = (
    await db.select().from(memberships).where(eq(memberships.userId, userId)).limit(1)
  )[0]

  const isMember =
    !!membership &&
    membership.tier !== 'free' &&
    membership.expiresAt != null &&
    membership.expiresAt > new Date()

  return {
    used: usedRow?.c || 0,
    limit: isMember ? Number.POSITIVE_INFINITY : FREE_MONTHLY_UPLOAD_QUOTA,
    isMember,
  }
}

export async function recordUpload(userId: string, paperId: string) {
  const month = new Date().toISOString().slice(0, 7)
  await db.insert(uploadQuotaLog).values({ userId, paperId, month })
}
