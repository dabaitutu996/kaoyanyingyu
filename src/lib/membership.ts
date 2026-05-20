import { eq } from 'drizzle-orm'
import { db } from '@/db/client'
import { memberships } from '@/db/schema'

export type Tier = 'free' | 'monthly' | 'yearly'

const PAID_ENABLED = process.env.ENABLE_PAID_TIER === 'true'

export async function getMembership(userId: string) {
  if (!PAID_ENABLED) {
    return { tier: 'free' as Tier, isMember: false, expiresAt: null as Date | null }
  }

  const membership = (
    await db.select().from(memberships).where(eq(memberships.userId, userId)).limit(1)
  )[0]

  if (!membership) {
    return { tier: 'free' as Tier, isMember: false, expiresAt: null as Date | null }
  }

  const expired = membership.expiresAt && membership.expiresAt < new Date()
  const tier = (expired ? 'free' : membership.tier) as Tier

  return {
    tier,
    isMember: tier !== 'free',
    expiresAt: membership.expiresAt ?? null,
  }
}

export async function requireMember(userId: string) {
  const membership = await getMembership(userId)
  if (!membership.isMember) {
    throw new Error('member_required')
  }
}
