'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, X, ChevronDown, Sparkles, ArrowLeft } from 'lucide-react'
import { TopNav } from '@/components/shared/TopNav'

export default function PricingPage() {
  const router = useRouter()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const plans = [
    {
      name: '基础体验版',
      price: '0',
      unit: '永久免费',
      desc: '专为基础备考考生设计的静心刷题空间',
      cta: '开始免费练习',
      href: '/login',
      features: [
        '阅读近 10 年真题全题型',
        '划词基础释义与音标',
        '长难句主谓宾彩色标注',
        '计时防走神答题练习',
        '基础答题记录与进度打卡',
        '个人试卷上传配额 5 份 / 月'
      ],
      popular: false
    },
    {
      name: '高效备考月卡',
      price: '19.9',
      unit: '/ 月',
      desc: '专为需要突破英语瓶颈、短期快速提分的同学设计',
      cta: '立即开通月卡',
      href: '#',
      features: [
        '包含基础版全部功能',
        '段落中文精译（会员专享）',
        'AI 解析洗稿（不限格式）',
        '个人试卷上传配额不限制',
        '查词深度大纲释义与词根',
        '生词本/答题记录云端同步',
        '多设备同时访问与数据导出'
      ],
      popular: false
    },
    {
      name: '全程陪伴年卡',
      price: '99',
      unit: '/ 年',
      desc: '适合考研备战全周期的同学，折合每天不到三角钱',
      cta: '立即订阅年卡',
      href: '#',
      features: [
        '包含月卡全部高级功能',
        '专属考研备考群与答疑',
        '未来新增高级功能免额外收费',
        '一次性投入，省心陪伴至考前',
        '专属尊贵 Premium 标识'
      ],
      popular: true
    }
  ]

  const comparisonRows = [
    { name: '阅读近 10 年真题全题型', free: true, premium: true },
    { name: '基础划词查词', free: true, premium: true },
    { name: '长难句原地彩色高亮', free: true, premium: true },
    { name: '计时答题', free: true, premium: true },
    { name: '学习进度打卡（含分享卡）', free: true, premium: true },
    { name: '上传配额限制', free: '5 份 / 月', premium: '无限上传' },
    { name: 'AI 文案自动解析洗稿', free: false, premium: true },
    { name: '段落深度翻译与语法拆解', free: false, premium: true },
    { name: '查词深度释义（词根 / 考研本义）', free: false, premium: true },
    { name: '生词本与答题数据云同步', free: false, premium: true },
    { name: '多设备同步访问', free: false, premium: true },
    { name: '数据批量导出 (CSV / TXT)', free: false, premium: true }
  ]

  const faqs = [
    {
      q: "V1 暂未开放付费，我现在可以先用哪些功能？",
      a: "在 V1 预览版本阶段，我们所有的功能都是免费开放的！包括查词、长难句彩色标注、真题练习和日历打卡。您只需登录账号即可完整体验。我们提供付费定价是为了让您了解未来的商业化规划，您可以放心使用当前的免费版。"
    },
    {
      q: "包月卡和包年卡有什么区别？中途可以升级吗？",
      a: "月卡适合中后期开始准备、或想要试用高级功能的考生；年卡则提供考研全周期的完整陪伴。中途您可以随时在“会员中心”补差价升级到年卡，系统会按照剩余天数自动折算。"
    },
    {
      q: "购买会员后可以退款吗？支持开具发票吗？",
      a: "购买 7 天内如未使用过会员专属的 AI 解析和段落精译服务，均可联系客服申请全额无理由退款。我们支持在会员中心一键开具电子增值税普通发票，发送至您的邮箱。"
    },
    {
      q: "如果会员过期了，我上传的试卷和生词本数据会被删除吗？",
      a: "绝对不会。无论您的会员是否过期，您在备考期间沉淀的所有数据（包括个人试卷库、历史答题记录、错题和生词本）都将永久保留在云端，供您随时查阅。我们尊重考生的劳动与备考成果。"
    }
  ]

  const handleCtaClick = (planName: string) => {
    if (planName === '基础体验版') {
      router.push('/login')
    } else {
      setSelectedPlan(planName)
      setDialogOpen(true)
    }
  }

  return (
    <div className="bg-neutral-50 min-h-screen text-neutral-900 selection:bg-accent-100 selection:text-accent-700 pb-20">
      <TopNav user={null} />

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 md:px-6 pt-24 md:pt-28 space-y-16">
        
        {/* Title area */}
        <div className="text-center max-w-md mx-auto space-y-3">
          <Link href="/" className="inline-flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-700 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            返回首页
          </Link>
          <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Pricing Plans</span>
          <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-neutral-900">
            考研周期内一次性投入，
            <br />
            少于一杯星巴克。
          </h1>
        </div>

        {/* Tier Cards Grid */}
        <div className="grid gap-6 md:grid-cols-3 items-stretch pt-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative border rounded-container bg-neutral-50 flex flex-col justify-between p-6 md:p-8 transition-all ${
                plan.popular
                  ? 'border-accent-500 shadow-md md:scale-[1.04] md:-translate-y-1'
                  : 'border-neutral-200/80 shadow-xs'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-accent-500 text-neutral-50 rounded-full text-[10px] font-bold tracking-wider uppercase">
                  最受欢迎
                </span>
              )}

              <div className="space-y-6">
                <div>
                  <h3 className="font-serif text-lg font-bold text-neutral-900">{plan.name}</h3>
                  <p className="text-xs text-neutral-400 mt-1 leading-normal min-h-[32px]">{plan.desc}</p>
                </div>

                <div className="flex items-baseline gap-1 py-2">
                  <span className="text-sm font-bold text-neutral-900">¥</span>
                  <span className="text-4xl md:text-5xl font-extrabold tracking-tight font-serif text-neutral-900">
                    {plan.price}
                  </span>
                  <span className="text-xs text-neutral-400 font-medium">{plan.unit}</span>
                </div>

                <button
                  onClick={() => handleCtaClick(plan.name)}
                  className={`w-full h-10 rounded-btn text-xs font-semibold select-none transition-all ${
                    plan.popular
                      ? 'bg-accent-500 text-neutral-50 hover:bg-accent-700 hover:-translate-y-0.5 active:translate-y-0'
                      : 'border border-neutral-300 hover:bg-neutral-200/50 text-neutral-700'
                  }`}
                >
                  {plan.cta}
                </button>

                <div className="h-px bg-neutral-200/60" />

                {/* Features Check list */}
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex gap-2 text-xs text-neutral-600 leading-normal">
                      <Check className="w-4 h-4 text-success shrink-0 stroke-[2]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Highlight disclaimer */}
        <p className="text-center text-xs text-neutral-400 font-medium">
          * V1 预览版本阶段暂未开放实际在线支付，全部高级会员功能对当前用户免费可用。
        </p>

        {/* Feature Matrix Table */}
        <section className="space-y-8 pt-8">
          <div className="text-center space-y-2">
            <h2 className="font-serif text-2xl font-bold text-neutral-900">完整权益对照表</h2>
            <p className="text-xs text-neutral-400">更透明、更克制、不留商业套路</p>
          </div>

          <div className="border border-neutral-200/80 rounded-container overflow-hidden bg-neutral-50 max-w-4xl mx-auto shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-100/80 border-b border-neutral-200 font-semibold text-neutral-700">
                  <th className="p-4 w-1/2">备考功能权益</th>
                  <th className="p-4 w-1/4 text-center">基础体验版</th>
                  <th className="p-4 w-1/4 text-center">Premium 会员</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/60">
                {comparisonRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-neutral-100/35 transition-colors text-neutral-600">
                    <td className="p-4 font-medium text-neutral-800">{row.name}</td>
                    
                    <td className="p-4 text-center">
                      {typeof row.free === 'boolean' ? (
                        row.free ? (
                          <Check className="w-4 h-4 text-success/80 mx-auto stroke-[2]" />
                        ) : (
                          <X className="w-4 h-4 text-neutral-300 mx-auto stroke-[1.5]" />
                        )
                      ) : (
                        <span className="font-semibold text-neutral-500">{row.free}</span>
                      )}
                    </td>

                    <td className="p-4 text-center">
                      {typeof row.premium === 'boolean' ? (
                        row.premium ? (
                          <Check className="w-4 h-4 text-accent-500 mx-auto stroke-[2.5]" />
                        ) : (
                          <X className="w-4 h-4 text-neutral-300 mx-auto stroke-[1.5]" />
                        )
                      ) : (
                        <span className="font-bold text-accent-500">{row.premium}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-8 pt-8 max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-bold text-center text-neutral-900 tracking-tight">资费常见问题</h2>
          
          <div className="border border-neutral-200/60 rounded-container overflow-hidden bg-neutral-50">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={idx} className="border-b border-neutral-200/50 last:border-0">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex justify-between items-center w-full px-6 py-4 text-left text-neutral-800 hover:bg-neutral-100/50 transition-colors"
                  >
                    <span className="font-semibold text-sm">{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs md:text-sm text-neutral-500 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>

      </main>

      {/* Upgrade Prompt Dialog Modal */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs" onClick={() => setDialogOpen(false)} />
          
          <div className="relative w-full max-w-sm bg-neutral-50 border border-neutral-200 shadow-lg rounded-dialog p-6 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-accent-50 rounded-full flex items-center justify-center mx-auto text-accent-500">
              <Sparkles className="w-6 h-6 stroke-[1.5]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-lg font-bold text-neutral-900">{selectedPlan} 开通提示</h3>
              <p className="text-xs text-neutral-500 leading-relaxed">
                当前产品处于 V1 开发预览期，在线支付网关与订阅功能暂未上线。为了感谢您的关注，我们已自动在开发态将您的账号标记为会员！
              </p>
            </div>
            <button
              onClick={() => setDialogOpen(false)}
              className="w-full h-10 bg-accent-500 hover:bg-accent-700 text-neutral-50 rounded-btn text-xs font-semibold select-none transition-colors"
            >
              好，我已知晓
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
