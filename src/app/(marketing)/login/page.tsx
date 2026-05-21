import { PhoneLoginForm } from '@/components/auth/PhoneLoginForm'
import { Reveal } from '@/components/shared/Reveal'

export default function LoginPage() {
  return (
    <div className="page-shell min-h-[100dvh]">
      <Reveal className="flex justify-center lg:justify-start">
        <div className="floating-pill">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-[#fff8f1]">
            EN
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.24em] text-ink-muted">Exam Reader</div>
            <div className="text-sm font-medium text-ink">登录后进入真题工作台</div>
          </div>
        </div>
      </Reveal>

      <div className="grid gap-8 py-12 md:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
        <Reveal className="space-y-8">
          <div className="space-y-6">
            <span className="eyebrow">V1 Foundation</span>
            <div className="space-y-5">
              <h1 className="headline-display text-ink">
                登录后，
                <br />
                直接开始读卷。
              </h1>
              <p className="max-w-2xl text-base leading-8 text-ink-light md:text-lg">
                入口页不该像运营海报。它只需要把价值说清楚，然后安静地把你送进题库和阅读器。
                这一版先保留手机号登录，后续再补微信能力。
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-[0.92fr_1.08fr]">
            <Reveal className="double-shell" delay={120}>
              <div className="double-core min-h-[220px] p-6">
                <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Why It Feels Better</div>
                <div className="mt-4 text-2xl font-semibold text-ink">卷子主视线始终完整。</div>
                <p className="mt-3 text-sm leading-6 text-ink-light">查词、计时、题号导航只在需要的时候出现，不抢画面。</p>
              </div>
            </Reveal>

            <Reveal className="double-shell" delay={220}>
              <div className="double-core min-h-[220px] p-6">
                <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Built For Consistency</div>
                <div className="mt-4 text-2xl font-semibold text-ink">题库、续做、打卡连成一条线。</div>
                <p className="mt-3 text-sm leading-6 text-ink-light">不是一次性刷题页面，而是能连续用几个月的学习工作台。</p>
              </div>
            </Reveal>
          </div>
        </Reveal>

        <Reveal delay={180}>
          <PhoneLoginForm />
        </Reveal>
      </div>
    </div>
  )
}
