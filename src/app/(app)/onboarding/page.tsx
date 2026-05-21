'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Reveal } from '@/components/shared/Reveal'

export default function OnboardingPage() {
  const router = useRouter()

  async function pick(targetExam: 'english_1' | 'english_2') {
    const res = await fetch('/api/me/target-exam', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ targetExam }),
    })

    if (!res.ok) return

    router.push('/')
    router.refresh()
  }

  return (
    <div className="page-shell flex min-h-[100dvh] flex-col">
      <Reveal className="flex justify-center lg:justify-start">
        <div className="floating-pill">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-[#fff8f1]">
            EN
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.24em] text-ink-muted">Onboarding</div>
            <div className="text-sm font-medium text-ink">先选你的默认题库科目</div>
          </div>
        </div>
      </Reveal>

      <div className="grid flex-1 gap-8 py-12 md:py-20 lg:grid-cols-[0.94fr_1.06fr] lg:items-center">
        <Reveal className="space-y-6">
          <span className="eyebrow">Choose A Track</span>
          <div className="space-y-5">
            <h1 className="headline-display text-ink">先定你的默认卷库。</h1>
            <p className="max-w-2xl text-base leading-8 text-ink-light md:text-lg">
              这里不是一次性设置，而是题库首页的默认视角。之后你仍然可以随时切换浏览另一科。
            </p>
          </div>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-2">
          <Reveal className="double-shell" delay={120}>
            <button
              onClick={() => void pick('english_1')}
              className="double-core group flex min-h-[320px] w-full flex-col justify-between p-7 text-left transition duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1"
            >
              <div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Primary Track</div>
                <div className="mt-5 text-[2.3rem] leading-none font-semibold text-ink">英语一</div>
                <p className="mt-4 text-sm leading-6 text-ink-light">学术阅读占比更重，适合多数偏研究型或学硕方向。</p>
              </div>
              <div className="flex items-center justify-between text-sm font-medium text-ink">
                <span>设为默认题库</span>
                <span className="icon-island bg-[rgba(163,83,52,0.08)] text-accent" aria-hidden="true">
                  ↗
                </span>
              </div>
            </button>
          </Reveal>

          <Reveal className="double-shell" delay={220}>
            <button
              onClick={() => void pick('english_2')}
              className="double-core group flex min-h-[320px] w-full flex-col justify-between p-7 text-left transition duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1"
            >
              <div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Primary Track</div>
                <div className="mt-5 text-[2.3rem] leading-none font-semibold text-ink">英语二</div>
                <p className="mt-4 text-sm leading-6 text-ink-light">更偏应用型场景，适合专硕和部分管理类方向。</p>
              </div>
              <div className="flex items-center justify-between text-sm font-medium text-ink">
                <span>设为默认题库</span>
                <span className="icon-island bg-[rgba(163,83,52,0.08)] text-accent" aria-hidden="true">
                  ↗
                </span>
              </div>
            </button>
          </Reveal>
        </div>
      </div>

      <Reveal delay={260}>
        <Link href="/login" className="premium-button-secondary w-full justify-between sm:w-auto">
          <span>返回登录页</span>
          <span className="icon-island" aria-hidden="true">
            ↗
          </span>
        </Link>
      </Reveal>
    </div>
  )
}
