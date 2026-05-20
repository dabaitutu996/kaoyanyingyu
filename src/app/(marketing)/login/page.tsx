import { PhoneLoginForm } from '@/components/auth/PhoneLoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-transparent px-6 py-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl space-y-5">
          <div className="inline-flex rounded-full border border-accent/10 bg-accent-bg px-3 py-1 font-sans text-xs text-accent">
            V1 Foundation
          </div>
          <h1 className="text-4xl font-semibold leading-tight text-ink md:text-5xl">
            登录后进入你的
            <br />
            考研英语真题库
          </h1>
          <p className="max-w-lg text-base leading-7 text-ink-light">
            当前 V1 先使用手机号登录。微信登录按仓库指令跳过，后续里程碑再补。
          </p>
        </div>

        <PhoneLoginForm />
      </div>
    </div>
  )
}
