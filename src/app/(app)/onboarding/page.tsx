'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Shield } from 'lucide-react'

export default function OnboardingPage() {
  const router = useRouter()
  const [exam, setExam] = useState<'english_1' | 'english_2' | null>(null)

  async function handleFinish(selectedExam: 'english_1' | 'english_2', selectedYear: number) {
    // Save to LocalStorage first
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('dev_user_mock')
        const current = stored ? JSON.parse(stored) : { phone: '13800000000' }
        const updated = {
          ...current,
          targetExam: selectedExam,
          targetYear: selectedYear,
          isPremium: true,
          streakDays: 14
        }
        localStorage.setItem('dev_user_mock', JSON.stringify(updated))
        
        // Write mock cookies so Next.js server components can bypass redirection
        // eslint-disable-next-line react-hooks/immutability
        document.cookie = `dev_user=${encodeURIComponent(JSON.stringify(updated))}; path=/; max-age=86400`
      } catch {
        // Ignore parse errors
      }
    }

    // Call actual endpoint if it exists
    await fetch('/api/me/target-exam', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ targetExam: selectedExam }),
    }).catch(() => null)

    router.push('/')
    router.refresh()
  }

  const handleExamSelect = (selectedExam: 'english_1' | 'english_2') => {
    setExam(selectedExam)
  }

  const handleYearSelect = (selectedYear: number) => {
    if (exam) {
      void handleFinish(exam, selectedYear)
    }
  }

  const handleSkip = () => {
    void handleFinish('english_1', 2026)
  }

  return (
    <main className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col justify-between py-12 px-4 md:px-6 relative overflow-hidden">
      {/* Background ambient light blobs to enrich visual colors */}
      <div className="absolute top-[-50px] left-1/4 w-72 h-72 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-rose-500/5 dark:bg-rose-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-12 left-1/3 w-96 h-96 bg-purple-500/5 dark:bg-purple-500/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      
      {/* Top bar with logo and skip button */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between z-10">
        <span className="font-serif text-sm font-bold tracking-wider text-accent-700 select-none">
          EXAM READER
        </span>
        <button
          onClick={handleSkip}
          className="text-xs text-neutral-400 hover:text-neutral-700 transition-colors font-medium"
        >
          跳过引导 (默认英语一 · 2026)
        </button>
      </header>

      {/* Main Form content */}
      <section className="max-w-2xl w-full mx-auto space-y-10 my-auto py-8 z-10">
        
        {/* Step 1: Choose Subject */}
        <div className="space-y-4 text-center">
          <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Onboarding Step 1</span>
          <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            欢迎，让我们为你定制
          </h1>
          <p className="text-xs md:text-sm text-neutral-400 max-w-sm mx-auto">
            选择您的备考科目以定制默认题库首页。您稍后可以随时在设置中更改。
          </p>
        </div>

        {/* Two large cards */}
        <div className="grid gap-4 sm:grid-cols-2 max-w-md mx-auto w-full">
          
          {/* English 1 */}
          <button
            onClick={() => handleExamSelect('english_1')}
            className={`relative border rounded-container bg-neutral-50 dark:bg-neutral-900 p-6 text-center flex flex-col items-center justify-center min-h-[110px] transition-all hover:scale-[1.02] active:scale-[0.98] ${
              exam === 'english_1'
                ? 'border-accent-500 ring-4 ring-accent-500/10 bg-accent-50/20 dark:bg-accent-950/20'
                : 'border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
            }`}
          >
            <span className="font-serif text-xl font-bold text-neutral-900 dark:text-neutral-50">英语一</span>
            {exam === 'english_1' && (
              <span className="absolute bottom-3 right-3 inline-flex w-5 h-5 items-center justify-center rounded-full bg-accent-500 text-neutral-50">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
            )}
          </button>

          {/* English 2 */}
          <button
            onClick={() => handleExamSelect('english_2')}
            className={`relative border rounded-container bg-neutral-50 dark:bg-neutral-900 p-6 text-center flex flex-col items-center justify-center min-h-[110px] transition-all hover:scale-[1.02] active:scale-[0.98] ${
              exam === 'english_2'
                ? 'border-accent-500 ring-4 ring-accent-500/10 bg-accent-50/20 dark:bg-accent-950/20'
                : 'border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
            }`}
          >
            <span className="font-serif text-xl font-bold text-neutral-900 dark:text-neutral-50">英语二</span>
            {exam === 'english_2' && (
              <span className="absolute bottom-3 right-3 inline-flex w-5 h-5 items-center justify-center rounded-full bg-accent-500 text-neutral-50">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
            )}
          </button>

        </div>

        {/* Step 2: Year Select (smooth fade-in after picking exam) */}
        {exam && (
          <div className="space-y-6 text-center pt-6 border-t border-neutral-200/50 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Onboarding Step 2</span>
              <h3 className="font-serif text-lg font-bold text-neutral-900">选择你的目标考研年份</h3>
            </div>
            <div className="flex justify-center gap-3">
              {[2026, 2027].map((targetYear) => (
                <button
                  key={targetYear}
                  onClick={() => handleYearSelect(targetYear)}
                  className="px-6 py-2.5 bg-neutral-50 hover:bg-neutral-200/40 border border-neutral-200 rounded-btn text-xs font-semibold text-neutral-700 transition-colors shadow-xs"
                >
                  {targetYear} 年考研
                </button>
              ))}
            </div>
          </div>
        )}

      </section>

      {/* Footer warning */}
      <footer className="max-w-md w-full mx-auto text-center text-[10px] text-neutral-400 leading-relaxed flex items-center justify-center gap-1.5">
        <Shield className="w-3.5 h-3.5 text-accent-300" />
        <span>您的备考偏好数据保存在本地云同步，绝不泄露给任何第三方机构。</span>
      </footer>

    </main>
  )
}
