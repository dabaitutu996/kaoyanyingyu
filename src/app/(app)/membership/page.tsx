import { getMembership } from '@/lib/membership'
import { getSessionUser } from '@/lib/session'

export default async function MembershipPage() {
  const user = await getSessionUser()
  const membership = user ? await getMembership(user.id) : { tier: 'free', isMember: false, expiresAt: null }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
      <div className="rounded-[28px] border border-border bg-paper p-6 shadow-sm">
        <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Membership</p>
        <h1 className="mt-3 text-3xl font-semibold text-ink">会员中心</h1>
        <p className="mt-4 text-sm leading-7 text-ink-light">当前版本按总控要求默认视为 `free`，等支付资质到位后再启用真实购买。</p>
        <div className="mt-6 rounded-2xl border border-border bg-surface p-4 text-sm">
          <div>tier: {membership.tier}</div>
          <div className="mt-1">isMember: {String(membership.isMember)}</div>
        </div>
      </div>
    </div>
  )
}
