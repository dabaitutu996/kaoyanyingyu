'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

const PHONE_RE = /^1[3-9]\d{9}$/

export function PhoneLoginForm() {
  const router = useRouter()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [devPending, setDevPending] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  function startCooldown() {
    if (timerRef.current) clearInterval(timerRef.current)
    setCooldown(60)
    timerRef.current = setInterval(() => {
      setCooldown((value) => {
        if (value <= 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          timerRef.current = null
          return 0
        }
        return value - 1
      })
    }, 1000)
  }

  async function sendCode() {
    setError(null)

    const res = await fetch('/api/sms/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone }),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setError(data.error || 'send_failed')
      return
    }

    startCooldown()
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    startTransition(async () => {
      const res = await fetch('/api/sms/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'verify_failed')
        return
      }

      router.push(data.isNewUser ? '/onboarding' : '/')
      router.refresh()
    })
  }

  async function devQuickLogin() {
    setError(null)
    setDevPending(true)

    try {
      const res = await fetch('/api/dev/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone: phone || '13800000000' }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'dev_login_failed')
        return
      }

      const meRes = await fetch('/api/me')
      const meData = await meRes.json().catch(() => ({}))
      const targetExam = meData?.user?.targetExam

      router.push(targetExam ? '/' : '/onboarding')
      router.refresh()
    } finally {
      setDevPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="double-shell w-full max-w-[34rem]">
      <div className="double-core flex flex-col gap-6 p-6 md:p-8">
        <div className="space-y-4">
          <div className="eyebrow">Phone Login</div>
          <div>
            <h2 className="text-[2.2rem] leading-none font-semibold text-ink">手机号登录</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-ink-light">
              验证码登录，配置了短信就走正式流程；没配短信时，开发态仍保留快捷入口。
            </p>
          </div>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Phone Number</span>
          <input
            type="tel"
            inputMode="numeric"
            placeholder="13800000000"
            value={phone}
            onChange={(event) => setPhone(event.target.value.trim())}
            className="premium-input"
            required
          />
        </label>

        <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-end">
          <label className="flex flex-col gap-2">
            <span className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Verification Code</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="6 位验证码"
              value={code}
              onChange={(event) => setCode(event.target.value.trim())}
              className="premium-input"
              required
            />
          </label>

          <button
            type="button"
            className="premium-button-secondary min-h-[56px] justify-between px-4 md:min-w-[180px]"
            disabled={!PHONE_RE.test(phone) || cooldown > 0}
            onClick={sendCode}
          >
            <span>{cooldown > 0 ? `${cooldown}s` : '获取验证码'}</span>
            <span className="icon-island" aria-hidden="true">
              ↗
            </span>
          </button>
        </div>

        {error ? (
          <div className="rounded-[1.25rem] border border-[rgba(163,83,52,0.14)] bg-[rgba(163,83,52,0.08)] px-4 py-3 text-sm text-accent">
            {error}
          </div>
        ) : null}

        <button type="submit" className="premium-button group w-full justify-between" disabled={pending}>
          <span>{pending ? '登录中...' : '登录 / 注册'}</span>
          <span className="icon-island" aria-hidden="true">
            ↗
          </span>
        </button>

        {process.env.NODE_ENV !== 'production' ? (
          <div className="double-shell p-[6px]">
            <div className="double-core p-4">
              <div className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">Developer Shortcut</div>
              <p className="mt-2 text-sm leading-6 text-ink-light">本地调试时不走短信，直接创建或进入当前用户。</p>
              <button
                type="button"
                className="premium-button-secondary mt-4 w-full justify-between"
                disabled={devPending}
                onClick={() => void devQuickLogin()}
              >
                <span>{devPending ? '进入中...' : '开发态直接进入'}</span>
                <span className="icon-island" aria-hidden="true">
                  ↗
                </span>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </form>
  )
}
