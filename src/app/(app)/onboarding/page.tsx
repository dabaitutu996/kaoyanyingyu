'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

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
    <div className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-3xl rounded-[28px] border border-border bg-paper p-8 shadow-sm md:p-10">
        <div className="mb-8 space-y-3">
          <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">Onboarding</p>
          <h1 className="text-3xl font-semibold text-ink md:text-4xl">你考英语几？</h1>
          <p className="max-w-xl text-base leading-7 text-ink-light">
            这个设置会决定试卷库首页默认展示的试题类型。后续可以在个人设置里再改。
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <button
            onClick={() => void pick('english_1')}
            className="rounded-3xl border border-border bg-surface px-6 py-8 text-left transition hover:border-accent/20 hover:bg-accent-bg"
          >
            <div className="mb-2 font-sans text-sm text-ink-muted">默认真题</div>
            <div className="text-2xl font-semibold text-ink">英语一</div>
            <p className="mt-3 text-sm leading-6 text-ink-light">学术阅读占比更重，适合大多数学硕方向。</p>
          </button>
          <button
            onClick={() => void pick('english_2')}
            className="rounded-3xl border border-border bg-surface px-6 py-8 text-left transition hover:border-accent/20 hover:bg-accent-bg"
          >
            <div className="mb-2 font-sans text-sm text-ink-muted">默认真题</div>
            <div className="text-2xl font-semibold text-ink">英语二</div>
            <p className="mt-3 text-sm leading-6 text-ink-light">更偏应用型场景，适合专硕和部分管理类方向。</p>
          </button>
        </div>

        <div className="mt-8">
          <Button variant="ghost" onClick={() => router.push('/login')}>
            返回登录页
          </Button>
        </div>
      </div>
    </div>
  )
}
