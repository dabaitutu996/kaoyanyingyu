'use client'

import { useState } from 'react'
import Link from 'next/link'
import { TopNav } from '@/components/shared/TopNav'
import { 
  BookOpen, Sparkles, BookMarked, CloudLightning, 
  ChevronDown, ArrowRight, Upload 
} from 'lucide-react'

export function MarketingHome() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const stats = [
    { label: '近 10 年真题', desc: '覆盖全部英语一与英语二真题', icon: BookOpen },
    { label: '72 万词条词典', desc: '内置词根、例句与考研大纲本义', icon: BookMarked },
    { label: '长难句语法结构', desc: '一键拆解主谓宾，告别死记硬背', icon: Sparkles },
    { label: '多端云端同步', desc: '在自习室电脑与 iPad 间无缝续做', icon: CloudLightning },
  ]

  const testimonials = [
    {
      quote: "以前用过的英语真题 App 充斥着花里胡哨的彩色广告和促销弹窗，让人很难静下心来。Exam Reader 没有任何干扰，纸张背景在自习室的屏幕上特别温润，感觉就是为了真正想做题的人设计的。",
      author: "林同学",
      school: "复旦大学 · 跨考二战",
      tag: "英语一 82 分"
    },
    {
      quote: "长难句分析真的是神仙功能，点击句子就能原地彩色高亮出主谓宾和修饰语，不需要跳过去看又臭又长的解析。查词也是原地小浮层，彻底告别了在浏览器开几十个翻译标签页的时代。",
      author: "周同学",
      school: "四川大学 · 大四在校",
      tag: "英语二 79 分"
    },
    {
      quote: "特别喜欢每天的打卡热力图。当看到绿色的色块一天天连起来，就会觉得今天也必须坚持刷完这篇 Text。分享卡片也做得很有质感，发在朋友圈不会觉得太有广告推销感。",
      author: "徐同学",
      school: "同济大学 · 往届在职",
      tag: "坚持打卡 124 天"
    }
  ]

  const faqs = [
    {
      q: "Exam Reader 与传统的在线刷题网站有什么区别？",
      a: "传统的刷题网站本质上是“题库表单”，追求做题快、看答案快，通常伴随着大量的彩色推广和促销。Exam Reader 遵循“卷子是主角，工具按需出现”的设计哲学。我们把试卷排版做到杂志级的精度，查词、长难句标注、答题全部在原地完成，没有多余的层级与页面跳动，带给您纸质书般的专注阅读体验。"
    },
    {
      q: "PDF 和 Word 上传解析是如何工作的？",
      a: "如果您手头有学校的模拟卷、或者其他年份的真题，只需在“上传”页面中拖入文件，我们的 AI 引擎就会自动进行文本流提取和题干结构化拆解。您可以在左右对齐的工作台里进行微调，随后便可以像官方真题一样，无缝地在阅读器里划词查词、打卡练习。"
    },
    {
      q: "目前 V1 版本是完全免费的吗？",
      a: "是的，我们目前处于 V1 阶段。核心的阅读器、真题库、长难句标注以及个人打卡记录全部免费开放。未来我们计划引入深度的 AI 解析洗稿、段落精译等高级会员功能，届时会推出极低价格的月度/年度订阅，但当前的免费版依然能完全满足您的日常刷题需要。"
    },
    {
      q: "数据可以在我的 iPad 和笔记本电脑之间同步吗？",
      a: "可以。只要您登录同一个手机号，您的所有答题记录、已添加的单词生词本、连续打卡天数以及上传的个人试卷库都将实时同步在云端。无论在自习室使用笔记本还是在床上拿 iPad 复盘，学习数据皆无缝衔接。"
    }
  ]

  return (
    <div className="bg-neutral-50 min-h-screen text-neutral-900 selection:bg-accent-100 selection:text-accent-700">
      <TopNav user={null} />

      {/* Hero Section */}
      <section className="relative pt-28 pb-20 md:pt-36 md:pb-28 max-w-6xl mx-auto px-4 md:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          
          {/* Left Hero Texts */}
          <div className="space-y-8 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider text-accent-700 bg-accent-50 border border-accent-100">
              <Sparkles className="w-3.5 h-3.5" />
              重新设计你的刷题体验
            </span>
            <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.08] text-neutral-900 tracking-tight">
              让真题，
              <br />
              回到它该有的样子。
            </h1>
            <p className="text-base md:text-lg leading-relaxed text-neutral-500 font-medium">
              摒弃冗余的彩色卡片与课程广告。我们提供一个<span className="text-accent-500">极其克制、充满杂志感</span>的阅读空间。查词、看解析、打卡，全部安静地在上下文里发生。
            </p>
            <div className="flex items-center gap-4 pt-2">
              <Link href="/login" className="px-6 py-3.5 bg-accent-500 text-neutral-50 rounded-btn text-sm font-semibold hover:bg-accent-700 transition-all hover:-translate-y-0.5 shadow-sm active:translate-y-0 duration-150">
                开始免费练习
              </Link>
              <Link href="/pricing" className="group flex items-center gap-1 px-4 py-3.5 text-neutral-600 hover:text-neutral-900 text-sm font-semibold transition-colors">
                查看定价方案
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Right Product Preview Mockup (Pure CSS & High fidelity) */}
          <div className="relative">
            <div className="absolute inset-0 bg-accent-500/5 blur-3xl rounded-full" />
            <div className="relative border border-neutral-200/80 rounded-container bg-paper shadow-md p-6 transform hover:rotate-1 hover:scale-[1.01] transition-all duration-300">
              
              {/* Mockup Header */}
              <div className="flex items-center justify-between border-b border-neutral-200/40 pb-4 mb-4">
                <div className="flex items-center gap-1.5 text-xs text-neutral-400 font-mono">
                  <span>2024</span>
                  <span>·</span>
                  <span>英语一</span>
                  <span>·</span>
                  <span className="text-neutral-700 font-medium">Text 1</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-success/20 border border-success/40" />
                  <span className="font-mono text-xs text-neutral-500">24:18</span>
                </div>
              </div>

              {/* Mockup Passage Paragraph */}
              <div className="space-y-3 font-serif text-[13.5px] leading-relaxed text-neutral-700">
                <p>
                  Researchers from the <span className="underline decoration-dotted decoration-accent-500 underline-offset-4 cursor-pointer text-accent-700">University of Oxford</span> have found that focused reading practice can improve long-term comprehension...
                </p>
                <div className="relative bg-accent-50/40 border-l-2 border-accent-300 pl-3 py-1.5 rounded-r-md my-4">
                  <p className="text-[12.5px] text-accent-700 font-medium">
                    [长难句] In a three-year study, graduate students who maintained a steady habit of reading full-length analytical passages were better at identifying...
                  </p>
                  <p className="text-[11.5px] text-neutral-500 mt-1 font-sans font-normal">
                    在这项为期三年的研究中，保持阅读整篇分析性文章习惯的研究生，更擅长找出...
                  </p>
                </div>
              </div>

              {/* Mockup Popup (Word lookup hover example) */}
              <div className="absolute top-1/2 left-[10%] w-60 bg-neutral-50 border border-neutral-200 shadow-lg rounded-card p-4 animate-bounce-slow">
                <div className="flex justify-between items-baseline">
                  <span className="font-mono text-sm font-bold text-neutral-900">comprehension</span>
                  <span className="font-mono text-[10px] text-neutral-400">/ˌkɒmprɪˈhenʃn/</span>
                </div>
                <p className="text-[12px] font-semibold text-accent-500 mt-1">n. 理解力，领悟力，理解</p>
                <div className="h-px bg-neutral-200/50 my-2" />
                <span className="text-[10px] text-neutral-400">已自动加入本篇生词本</span>
              </div>

              {/* Mockup bottom float tray */}
              <div className="mt-8 flex items-center justify-between border-t border-neutral-200/30 pt-4 text-xs font-mono">
                <div className="flex items-center gap-1">
                  <span className="w-5 h-5 rounded-full bg-accent-500 text-neutral-50 flex items-center justify-center font-bold text-[10px]">21</span>
                  <span className="w-5 h-5 rounded-full bg-accent-50 text-accent-700 flex items-center justify-center font-bold text-[10px]">22</span>
                  <span className="w-5 h-5 rounded-full bg-neutral-100 text-neutral-400 flex items-center justify-center font-bold text-[10px]">23</span>
                </div>
                <button className="px-3 py-1 bg-accent-500 text-neutral-50 rounded-full font-sans font-semibold text-[11px]">
                  提交试卷
                </button>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* Proof Stats Belt */}
      <section className="bg-neutral-100 border-y border-neutral-200/40 py-12">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <div key={index} className="flex gap-4 items-start">
                  <div className="p-2.5 bg-neutral-50 rounded-lg border border-neutral-200/50 text-accent-500 shadow-xs">
                    <Icon className="w-5 h-5 stroke-[1.5]" />
                  </div>
                  <div>
                    <h3 className="font-sans font-semibold text-sm text-neutral-900">{stat.label}</h3>
                    <p className="text-xs text-neutral-400 mt-1 leading-normal">{stat.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Feature 1: Reader */}
      <section className="py-20 md:py-28 max-w-6xl mx-auto px-4 md:px-6">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          
          {/* Visual: Reader mockup */}
          <div className="relative order-2 lg:order-1">
            <div className="border border-neutral-200/80 rounded-container bg-neutral-50 shadow-sm p-8 space-y-6">
              <div className="h-6 w-32 bg-neutral-200/60 rounded-md" />
              <div className="space-y-3">
                <div className="h-4 w-full bg-neutral-200/60 rounded-md" />
                <div className="h-4 w-[92%] bg-neutral-200/60 rounded-md" />
                <div className="h-4 w-[96%] bg-neutral-200/60 rounded-md" />
                <div className="h-4 w-[85%] bg-neutral-200/60 rounded-md" />
              </div>
              <div className="border border-neutral-200/80 rounded-card p-4 bg-paper space-y-3">
                <div className="flex gap-2">
                  <span className="w-4 h-4 rounded-md border border-neutral-300" />
                  <div className="h-4 w-48 bg-neutral-200/60 rounded-md" />
                </div>
                <div className="flex gap-2">
                  <span className="w-4 h-4 rounded-md border border-accent-300 bg-accent-50" />
                  <div className="h-4 w-40 bg-neutral-200/60 rounded-md" />
                </div>
              </div>
            </div>
          </div>

          {/* Texts */}
          <div className="space-y-6 order-1 lg:order-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase">Feature 01 / Focused Space</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-neutral-900 tracking-tight">
              克制，让眼睛重新聚焦在文本上。
            </h2>
            <p className="text-sm md:text-base leading-relaxed text-neutral-500 font-medium">
              我们将英文正文排版到完美的 72 字符宽度，这是人眼扫视最为舒适的比例。所有查词小浮层、长难句标注以及选项卡，都只在您点击或者高亮时于原页显示。没有恼人的弹窗，没有多余的层级跳转。
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {['划词翻译', '智能长难句', '高亮记忆', '计时防走神'].map((chip) => (
                <span key={chip} className="px-3 py-1 bg-neutral-100 text-neutral-600 rounded-full text-xs font-semibold select-none border border-neutral-200/30">
                  {chip}
                </span>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* Feature 2: Parser Editor */}
      <section className="py-20 md:py-28 bg-neutral-100/50 border-y border-neutral-200/30">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            
            {/* Texts */}
            <div className="space-y-6">
              <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase">Feature 02 / Parser Studio</span>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-neutral-900 tracking-tight">
                上传你的专有资料，
                <br />
                30 秒转化为真题模版。
              </h2>
              <p className="text-sm md:text-base leading-relaxed text-neutral-500 font-medium">
                拖入您手头的 Word、PDF 或是手拍图片。我们强大的 AI 解析引擎将自动解析并拆分出文章正文、题干与 ABCD 选项，并直接渲染至结构预览台。您可以在几秒内微调修正，随后放入个人试卷库，享受完整的阅读器功能。
              </p>
              <div>
                <Link href="/upload" className="inline-flex items-center gap-1 text-sm font-semibold text-accent-500 hover:text-accent-700 transition-colors">
                  上传新文档 ↗
                </Link>
              </div>
            </div>

            {/* Visual: Upload zone mock */}
            <div className="relative">
              <div className="border-2 border-dashed border-neutral-300 rounded-container p-10 bg-neutral-50 flex flex-col items-center justify-center text-center shadow-xs">
                <div className="p-4 bg-accent-50 rounded-full text-accent-500 mb-4">
                  <Upload className="w-6 h-6 stroke-[1.5]" />
                </div>
                <h3 className="font-semibold text-sm text-neutral-900">拖拽文件到此处上传</h3>
                <p className="text-xs text-neutral-400 mt-2">支持 .docx / .pdf / .jpg / .png，最大不超过 30 MB</p>
                <button className="mt-4 px-4 py-2 bg-neutral-100 border border-neutral-200 hover:bg-neutral-200/50 rounded-btn text-xs font-semibold text-neutral-700 transition-all select-none">
                  选择文件
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Feature 3: Heatmap */}
      <section className="py-20 md:py-28 max-w-6xl mx-auto px-4 md:px-6">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          
          {/* Heatmap background visual */}
          <div className="relative p-6 bg-neutral-50 border border-neutral-200/80 rounded-container shadow-xs overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,var(--color-accent-500)_0,transparent_100%)]" />
            <div className="relative space-y-4">
              <div className="text-center space-y-1">
                <span className="font-serif text-5xl font-extrabold text-neutral-900">213</span>
                <p className="text-xs text-neutral-400">距 2026 考研日 (天)</p>
              </div>
              
              {/* Mock heatmap grids */}
              <div className="flex flex-wrap gap-1.5 justify-center py-2 max-w-xs mx-auto opacity-70">
                {Array.from({ length: 48 }).map((_, i) => {
                  const colors = [
                    'bg-neutral-200/60',
                    'bg-accent-500/10',
                    'bg-accent-500/30',
                    'bg-accent-500/60',
                    'bg-accent-500/85',
                  ]
                  const c = colors[i % 5]
                  return <span key={i} className={`w-3.5 h-3.5 rounded-[3px] ${c}`} />
                })}
              </div>
            </div>
          </div>

          {/* Texts */}
          <div className="space-y-6">
            <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase">Feature 03 / Continuous Streak</span>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-neutral-900 tracking-tight">
              打卡，陪伴你走过最孤独的几个月。
            </h2>
            <p className="text-sm md:text-base leading-relaxed text-neutral-500 font-medium">
              备考是一场孤独的修行。我们的日历热力图能忠实记录你刷完的每一篇 Text，把你的坚持转化为可见的绿色和陶土橙矩阵。你还可以生成一张排版极具文艺感与成就感的正方形分享卡片，无声地宣告你的决心。
            </p>
            <div>
              <Link href="/login" className="inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-neutral-900 text-neutral-50 rounded-btn text-xs font-semibold hover:bg-neutral-700 transition-colors shadow-xs">
                立即建立学习目标
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-neutral-100 border-t border-neutral-200/40 py-20">
        <div className="max-w-6xl mx-auto px-4 md:px-6 space-y-12">
          <div className="text-center max-w-md mx-auto space-y-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase">Words from Candidates</span>
            <h2 className="font-serif text-3xl font-bold text-neutral-900 tracking-tight">自习室里的真实声音</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((test, idx) => (
              <div key={idx} className="bg-neutral-50 border border-neutral-200/50 rounded-card p-6 md:p-8 flex flex-col justify-between hover:shadow-xs transition-shadow">
                <p className="text-sm leading-relaxed text-neutral-600 italic">“{test.quote}”</p>
                <div className="mt-6 pt-4 border-t border-neutral-200/30 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-semibold text-neutral-900 block">{test.author}</span>
                    <span className="text-neutral-400 block mt-0.5">{test.school}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-accent-50 text-accent-700 rounded-full font-medium scale-90">
                    {test.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="py-20 md:py-28 max-w-6xl mx-auto px-4 md:px-6">
        <div className="border border-accent-100 rounded-container bg-accent-50/20 p-8 md:p-12 text-center max-w-3xl mx-auto space-y-6">
          <h2 className="font-serif text-3xl font-bold text-neutral-900">克制的定价，少于一杯星巴克。</h2>
          <p className="text-sm text-neutral-500 max-w-lg mx-auto">
            我们秉持对教育工具的严谨态度。核心功能全部免费，未来推出的 AI 高级润色与深度例句将只面向会员开放，且提供极具性价比的订阅，绝不设置隐藏扣费。
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link href="/pricing" className="px-5 py-3 bg-accent-500 text-neutral-50 rounded-btn text-xs font-semibold hover:bg-accent-700 transition-colors shadow-xs w-full sm:w-auto">
              查看详细价格与权益对照
            </Link>
            <span className="text-xs text-neutral-400 font-medium">V1 暂未开放付费，当前所有功能完全免费。</span>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-20 border-t border-neutral-200/40 bg-neutral-50">
        <div className="max-w-3xl mx-auto px-4 md:px-6 space-y-10">
          <h2 className="font-serif text-3xl font-bold text-center text-neutral-900 tracking-tight">常见问题解答</h2>
          
          <div className="border border-neutral-200/60 rounded-container overflow-hidden bg-neutral-50">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={idx} className="border-b border-neutral-200/50 last:border-0">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex justify-between items-center w-full px-6 py-4.5 text-left text-neutral-800 hover:bg-neutral-100/50 transition-colors"
                  >
                    <span className="font-semibold text-sm">{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs md:text-sm text-neutral-500 leading-relaxed animate-in fade-in slide-in-from-top-1 duration-200">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200/50 bg-neutral-100 py-16 text-neutral-500 text-xs">
        <div className="max-w-6xl mx-auto px-4 md:px-6 grid gap-8 grid-cols-2 md:grid-cols-5">
          
          <div className="col-span-2 space-y-4">
            <span className="font-serif text-sm font-semibold tracking-wider text-accent-700">EXAM READER</span>
            <p className="leading-relaxed max-w-xs">
              「卷子是主角，工具按需出现」的考研英语真题阅读空间。让专注力回归阅读本身，帮助您顺利通过考研之路上最难的一关。
            </p>
            <p className="text-[10px] text-neutral-400">© 2026 Exam Reader. All rights reserved.</p>
          </div>

          <div className="space-y-3">
            <span className="font-semibold text-neutral-700 block">产品功能</span>
            <ul className="space-y-2">
              <li><Link href="/login" className="hover:text-neutral-900 transition-colors">真题阅读器</Link></li>
              <li><Link href="/upload" className="hover:text-neutral-900 transition-colors">解析编辑器</Link></li>
              <li><Link href="/wordbook" className="hover:text-neutral-900 transition-colors">我的生词本</Link></li>
              <li><Link href="/checkin" className="hover:text-neutral-900 transition-colors">打卡记录</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <span className="font-semibold text-neutral-700 block">备考资源</span>
            <ul className="space-y-2">
              <li><Link href="/" className="hover:text-neutral-900 transition-colors">英语一真题</Link></li>
              <li><Link href="/" className="hover:text-neutral-900 transition-colors">英语二真题</Link></li>
              <li><Link href="/" className="hover:text-neutral-900 transition-colors">长难句标注规范</Link></li>
              <li><Link href="/" className="hover:text-neutral-900 transition-colors">备考指南</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <span className="font-semibold text-neutral-700 block">服务与隐私</span>
            <ul className="space-y-2">
              <li><Link href="/" className="hover:text-neutral-900 transition-colors">使用协议</Link></li>
              <li><Link href="/" className="hover:text-neutral-900 transition-colors">隐私政策</Link></li>
              <li><Link href="/" className="hover:text-neutral-900 transition-colors">ICP 备 10245678 号-1</Link></li>
            </ul>
          </div>

        </div>
      </footer>
    </div>
  )
}
