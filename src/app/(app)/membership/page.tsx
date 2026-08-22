'use client'

import { useEffect, useState } from 'react'
import { Check, ShieldCheck, Sparkles, Zap, ArrowRight, Smartphone, QrCode } from 'lucide-react'

type Tier = 'free' | 'monthly' | 'yearly'

export default function MembershipPage() {
  const [tier, setTier] = useState<Tier>('free')
  const [expiresAt, setExpiresAt] = useState<string | null>(null)
  const [showPayModal, setShowPayModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<{ id: Tier; title: string; price: number } | null>(null)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const [loading, setLoading] = useState(true)

  // Load from localStorage on client side
  useEffect(() => {
    const initMembership = () => {
      const cachedTier = window.localStorage.getItem('mock_membership_tier') as Tier
      const cachedExpiry = window.localStorage.getItem('mock_membership_expiry')
      if (cachedTier) {
        setTier(cachedTier)
        setExpiresAt(cachedExpiry)
      } else {
        setTier('free')
      }
      setLoading(false)
    }

    const timer = setTimeout(initMembership, 0)
    return () => clearTimeout(timer)
  }, [])

  const handleSelectPlan = (planId: Tier, title: string, price: number) => {
    setSelectedPlan({ id: planId, title, price })
    setShowPayModal(true)
    setPaymentSuccess(false)
  }

  const handleSimulatePayment = () => {
    if (!selectedPlan) return
    
    // Simulate successful payment
    setPaymentSuccess(true)
    setTimeout(() => {
      const expiryDate = new Date()
      if (selectedPlan.id === 'yearly') {
        expiryDate.setFullYear(expiryDate.getFullYear() + 1)
      } else {
        expiryDate.setMonth(expiryDate.getMonth() + 1)
      }
      
      const expiryStr = expiryDate.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
      
      window.localStorage.setItem('mock_membership_tier', selectedPlan.id)
      window.localStorage.setItem('mock_membership_expiry', expiryStr)
      setTier(selectedPlan.id)
      setExpiresAt(expiryStr)
      
      // Close modal
      setShowPayModal(false)
      setSelectedPlan(null)
    }, 1500)
  }

  const handleCancelMembership = () => {
    if (confirm('确认降级到免费版吗？降级后将失去 Pro 会员专属解析额度及导出权益。')) {
      window.localStorage.removeItem('mock_membership_tier')
      window.localStorage.removeItem('mock_membership_expiry')
      setTier('free')
      setExpiresAt(null)
    }
  }

  const plans = [
    {
      id: 'monthly' as Tier,
      title: '月度体验计划',
      price: 19.9,
      period: '月',
      desc: '适合短期临考突击，体验 AI 真题精读全套特权。',
      popular: false,
    },
    {
      id: 'yearly' as Tier,
      title: '年度备考通关',
      price: 99,
      period: '年',
      desc: '最受欢迎的年度方案，覆盖完整考研周期，日均仅需 0.27 元。',
      popular: true,
    }
  ]

  const vipFeatures = [
    {
      title: 'AI 试卷无限解析',
      desc: '支持上传您自己的 PDF / Word / 图片试卷，AI 自动转译为精读格式，免受篇数额度限制。'
    },
    {
      title: '生词本无上限导出',
      desc: '一键将生词本导出为 Kindle-friendly CSV、TXT 等格式，方便在电子书和背单词软件中导入。'
    },
    {
      title: '难句语法精细剖析',
      desc: '解锁长难句的主谓宾关系图谱以及精准翻译，逐词对照拆解，扫清语法盲区。'
    },
    {
      title: '双语精读库全解锁',
      desc: '无缝畅读 2010 - 2025 年所有考研英语一、英语二真题，包含完整精细讲解。'
    },
    {
      title: '多端云同步 & 备份',
      desc: '云端同步您的答题记录、生词本和精读高亮，更换设备也不会丢失备考进度。'
    },
    {
      title: '尊享极速解析通道',
      desc: '使用专属的并发解析集群，AI 试卷解析排队时间减少 90%，随时即传即看。'
    }
  ]

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6 text-center text-xs text-neutral-400">
        正在读取订阅状态...
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 space-y-10">
      
      {/* Title section */}
      <section className="flex flex-col gap-1.5 border-b border-neutral-200/50 pb-6">
        <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Membership</span>
        <h1 className="font-serif text-3xl font-bold text-neutral-900 tracking-tight flex items-center gap-2.5">
          <ShieldCheck className="w-8 h-8 text-accent-500 stroke-[1.5]" />
          <span>会员中心</span>
        </h1>
        <p className="text-xs text-neutral-400 font-medium">升级为 Pro 会员，解锁无限试卷解析、长难句结构图谱与全量真题库。</p>
      </section>

      {/* Subscription Status Card */}
      <div className="relative border border-neutral-200 bg-paper rounded-container p-6 md:p-8 shadow-xs overflow-hidden">
        {/* Background gradient effects */}
        <div className="absolute right-0 top-0 -mt-12 -mr-12 w-48 h-48 rounded-full bg-accent-50/30 blur-3xl" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                tier === 'free' 
                  ? 'bg-neutral-100 text-neutral-500 border border-neutral-200' 
                  : 'bg-accent-50 text-accent-700 border border-accent-200/60'
              }`}>
                {tier === 'free' ? '标准版账户 (Free)' : tier === 'monthly' ? 'Pro 月度会员' : 'Pro 年度会员'}
              </span>
              {tier !== 'free' && (
                <span className="flex items-center gap-0.5 text-accent-500">
                  <Sparkles className="w-3.5 h-3.5 fill-accent-500" />
                </span>
              )}
            </div>
            
            <h2 className="font-serif text-2xl font-bold text-neutral-900">
              {tier === 'free' ? '开启全功能高效解构备考' : '您已开启 Pro 全功能会员权益'}
            </h2>
            
            <p className="text-xs text-neutral-400 max-w-xl leading-relaxed">
              {tier === 'free' 
                ? '免费版账户提供 5 篇试卷解析额度以及官方真题的基础阅读模式。升级 Pro 会员解锁无限自定义解析与长难句图谱剖析。' 
                : `您的 Pro 特权处于生效中。服务有效期至：${expiresAt}。感谢您对我们平台的支持，祝您考研顺利上岸！`}
            </p>
          </div>

          <div className="flex-none">
            {tier === 'free' ? (
              <a 
                href="#pricing-plans" 
                className="inline-flex h-11 items-center justify-center rounded-btn bg-accent-500 px-6 text-xs font-semibold text-neutral-50 shadow-xs hover:bg-accent-700 transition-colors"
              >
                <span>升级 Pro 会员</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </a>
            ) : (
              <button 
                onClick={handleCancelMembership}
                className="inline-flex h-10 items-center justify-center rounded-btn border border-neutral-200 bg-neutral-50 px-5 text-xs font-medium text-neutral-400 hover:text-red-500 hover:border-red-200 transition-colors"
              >
                <span>取消自动续费</span>
              </button>
            )}
          </div>
        </div>

        {/* Quota Usage Grid (Simulated Metrics) */}
        <div className="grid gap-4 mt-8 pt-8 border-t border-neutral-100 grid-cols-1 sm:grid-cols-3">
          <div className="bg-neutral-50 border border-neutral-200/40 rounded-card p-4 space-y-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 block">AI 试卷解析额度</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-2xl font-bold text-neutral-800">
                {tier === 'free' ? '3 / 5' : '无限'}
              </span>
              {tier === 'free' && <span className="text-[10px] text-neutral-400 font-semibold">篇</span>}
            </div>
            {/* Progress bar */}
            <div className="w-full h-1 bg-neutral-200 rounded-full overflow-hidden">
              <div className="h-full bg-accent-500" style={{ width: tier === 'free' ? '60%' : '100%' }} />
            </div>
          </div>

          <div className="bg-neutral-50 border border-neutral-200/40 rounded-card p-4 space-y-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 block">生词存储限额</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-2xl font-bold text-neutral-800">
                {tier === 'free' ? '28 / 100' : '无限制'}
              </span>
              {tier === 'free' && <span className="text-[10px] text-neutral-400 font-semibold">个</span>}
            </div>
            {/* Progress bar */}
            <div className="w-full h-1 bg-neutral-200 rounded-full overflow-hidden">
              <div className="h-full bg-accent-500" style={{ width: tier === 'free' ? '28%' : '100%' }} />
            </div>
          </div>

          <div className="bg-neutral-50 border border-neutral-200/40 rounded-card p-4 space-y-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 block">真题库覆盖范围</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-2xl font-bold text-neutral-800">
                {tier === 'free' ? '近 3 年' : '2010 - 2025 年'}
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-full h-1 bg-neutral-200 rounded-full overflow-hidden">
              <div className="h-full bg-accent-500" style={{ width: tier === 'free' ? '20%' : '100%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Tiers Grid */}
      {tier === 'free' && (
        <div id="pricing-plans" className="space-y-6 pt-2 scroll-mt-20">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Upgrade</span>
            <h2 className="font-serif text-2xl font-bold text-neutral-900">选择适合您的 Pro 方案</h2>
            <p className="text-xs text-neutral-400">所有方案支持全端通用。升级后即刻生效，助您攻坚高难句式与词汇阻碍。</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto items-stretch">
            {plans.map((plan) => (
              <div 
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-container border bg-paper p-6 md:p-8 transition-all duration-300 ${
                  plan.popular 
                    ? 'border-accent-500 shadow-sm ring-1 ring-accent-500/20' 
                    : 'border-neutral-200 shadow-2xs hover:border-neutral-300'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 right-6 bg-accent-500 text-neutral-50 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider shadow-2xs">
                    最受欢迎 (Recommended)
                  </span>
                )}
                
                <div className="space-y-5">
                  <div className="space-y-1">
                    <h3 className="font-serif text-lg font-bold text-neutral-900">{plan.title}</h3>
                    <p className="text-xs text-neutral-400 leading-normal">{plan.desc}</p>
                  </div>
                  
                  <div className="flex items-baseline gap-1 py-1">
                    <span className="text-xs font-semibold text-neutral-400 font-sans">¥</span>
                    <span className="font-serif text-4xl font-extrabold text-neutral-950 tracking-tight">{plan.price}</span>
                    <span className="text-xs font-medium text-neutral-400">/ {plan.period}</span>
                  </div>
                  
                  <div className="w-full h-px bg-neutral-100" />
                  
                  <ul className="space-y-2.5 text-xs text-neutral-500 font-medium">
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-accent-500 shrink-0 mt-0.5" />
                      <span>{plan.id === 'yearly' ? '无限制 AI 试卷解析额度' : '每月 10 篇 AI 试卷解析额度'}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-accent-500 shrink-0 mt-0.5" />
                      <span>长难句语法结构拆解</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-accent-500 shrink-0 mt-0.5" />
                      <span>生词本一键批量导出 (TXT / CSV)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-accent-500 shrink-0 mt-0.5" />
                      <span>2010 - 2025 全真题精读解析库</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-8 pt-4">
                  <button 
                    onClick={() => handleSelectPlan(plan.id, plan.title, plan.price)}
                    className={`w-full h-11 rounded-btn text-xs font-semibold flex items-center justify-center transition-colors shadow-2xs ${
                      plan.popular 
                        ? 'bg-accent-500 hover:bg-accent-700 text-neutral-50' 
                        : 'bg-neutral-50 border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <span>立即订购</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIP Benefits details grid */}
      <div className="space-y-6 pt-4">
        <div className="border-t border-neutral-200/50 pt-8">
          <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 uppercase block pl-1">
            Pro 专属权益详情
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {vipFeatures.map((feat, index) => (
            <div key={index} className="border border-neutral-200/60 bg-paper rounded-container p-5 space-y-2 shadow-3xs">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-50 text-accent-500">
                <Zap className="h-4 w-4" />
              </div>
              <h4 className="font-serif text-sm font-bold text-neutral-900 mt-1">{feat.title}</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Simulated Payment Modal */}
      {showPayModal && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-2xs">
          <div className="w-full max-w-md rounded-container border border-neutral-200 bg-paper p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-250">
            <button 
              onClick={() => setShowPayModal(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 font-bold text-base w-6 h-6 flex items-center justify-center"
            >
              ✕
            </button>

            <div className="text-center space-y-4 py-4">
              <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Checkout</span>
              <h3 className="font-serif text-lg font-bold text-neutral-950">
                确认开通 {selectedPlan.title}
              </h3>
              
              <div className="bg-neutral-50 rounded-card border border-neutral-200/40 p-4 inline-flex flex-col items-center">
                <span className="text-[10px] font-semibold text-neutral-400">应付金额</span>
                <div className="flex items-baseline gap-0.5 text-accent-500 mt-1">
                  <span className="text-sm font-sans font-bold">¥</span>
                  <span className="font-serif text-3xl font-extrabold tracking-tight">{selectedPlan.price}</span>
                </div>
              </div>

              {/* Simulated QR Code Area */}
              <div className="border border-neutral-200 rounded-card p-5 max-w-[200px] mx-auto bg-white shadow-xs relative overflow-hidden group">
                <div className="relative w-36 h-36 mx-auto bg-neutral-50 flex items-center justify-center rounded-lg border border-neutral-100">
                  {paymentSuccess ? (
                    <div className="flex flex-col items-center gap-1.5 text-emerald-600 animate-bounce">
                      <ShieldCheck className="w-12 h-12 stroke-[1.5]" />
                      <span className="text-[10px] font-bold">支付成功</span>
                    </div>
                  ) : (
                    <div className="relative">
                      <QrCode className="w-28 h-28 text-neutral-900" />
                      {/* Clay Orange vertical scanning bar */}
                      <div className="absolute left-0 w-full h-0.5 bg-accent-500 top-0 animate-bounce" style={{ animationDuration: '3s' }} />
                    </div>
                  )}
                </div>
                <div className="mt-3 text-[10px] text-neutral-400 font-semibold flex items-center justify-center gap-1">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>使用微信或支付宝扫码</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleSimulatePayment}
                  disabled={paymentSuccess}
                  className="w-full h-11 rounded-btn bg-accent-500 hover:bg-accent-700 text-neutral-50 text-xs font-semibold flex items-center justify-center transition-colors shadow-xs"
                >
                  {paymentSuccess ? '正在处理中...' : '模拟扫码支付成功'}
                </button>
              </div>

              <p className="text-[9px] text-neutral-400 font-medium">
                此页面为前端界面设计稿预览。点击"模拟扫码支付成功"即可自动为您开通 Mock 会员资格。
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
