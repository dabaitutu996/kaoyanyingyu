'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'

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
    <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-border bg-paper p-6 shadow-sm">
      <div className="space-y-1">
        <h2 className="font-sans text-lg font-semibold text-ink">手机号登录</h2>
        <p className="text-sm text-ink-muted">短信验证码登录，未配置短信凭证时会走开发 stub。</p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm text-ink-light">手机号</span>
        <input
          type="tel"
          inputMode="numeric"
          placeholder="13800000000"
          value={phone}
          onChange={(event) => setPhone(event.target.value.trim())}
          className="h-11 rounded-xl border border-border bg-paper px-3 text-sm outline-none transition focus:border-accent"
          required
        />
      </label>

      <div className="flex items-end gap-2">
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-sm text-ink-light">验证码</span>
          <input
            type="text"
            inputMode="numeric"
            placeholder="6 位验证码"
            value={code}
            onChange={(event) => setCode(event.target.value.trim())}
            className="h-11 rounded-xl border border-border bg-paper px-3 text-sm outline-none transition focus:border-accent"
            required
          />
        </label>
        <Button
          type="button"
          variant="secondary"
          className="h-11 rounded-xl px-3"
          disabled={!PHONE_RE.test(phone) || cooldown > 0}
          onClick={sendCode}
        >
          {cooldown > 0 ? `${cooldown}s` : '获取验证码'}
        </Button>
      </div>

      {error ? <p className="text-sm text-wrong">{error}</p> : null}

      <Button type="submit" className="h-11 rounded-xl" disabled={pending}>
        {pending ? '登录中...' : '登录 / 注册'}
      </Button>

      {process.env.NODE_ENV !== 'production' ? (
        <div className="rounded-xl border border-accent/10 bg-accent-bg/50 p-3">
          <p className="text-xs text-ink-light">开发模式快捷入口，不走短信。</p>
          <Button
            type="button"
            variant="secondary"
            className="mt-2 h-10 w-full rounded-xl"
            disabled={devPending}
            onClick={() => void devQuickLogin()}
          >
            {devPending ? '进入中...' : '开发态直接进入'}
          </Button>
        </div>
      ) : null}
    </form>
  )
}
