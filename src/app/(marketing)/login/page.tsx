import { PhoneLoginForm } from '@/components/auth/PhoneLoginForm'

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-neutral-50 flex">
      {/* Left split-pane for desktop (>=1024px) */}
      <section className="hidden lg:flex flex-col justify-between w-1/2 bg-neutral-100 p-12 border-r border-neutral-200/50">
        {/* Brand signature */}
        <div className="font-serif text-sm font-bold tracking-wider text-accent-700 select-none">
          EXAM READER
        </div>

        {/* Catchphrase */}
        <div className="space-y-6 max-w-md">
          <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-neutral-900 tracking-tight">
            在自习室、在图书馆，
            <br />
            让真题安静地陪你到考研日。
          </h1>
          <p className="text-sm md:text-base leading-relaxed text-neutral-500 font-medium">
            我们相信优秀的教育工具应当是温润、安静、自然的。这里没有课程大纲推广，没有促销诱导，只有最纯粹的真题阅读体验与长难句沉淀。
          </p>
        </div>

        {/* Footer info */}
        <div className="text-xs text-neutral-400 font-medium">
          © 2026 Exam Reader. Built for focused candidates.
        </div>
      </section>

      {/* Right split-pane (Form section) */}
      <section className="flex-1 flex flex-col justify-center items-center px-4 py-12 md:px-6">
        {/* Simple Brand Header for Mobile */}
        <div className="lg:hidden mb-8 text-center space-y-2">
          <span className="font-serif text-lg font-bold tracking-wider text-accent-700 block">EXAM READER</span>
          <span className="text-xs text-neutral-400">安静、克制、值得长期停留的真题阅读器</span>
        </div>

        <PhoneLoginForm />
      </section>
    </main>
  )
}
