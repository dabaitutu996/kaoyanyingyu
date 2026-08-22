'use client'

import { useState } from 'react'
import { Share2, Download, ShieldCheck, QrCode } from 'lucide-react'

interface ShareCardProps {
  done: boolean
}

export function ShareCard({ done }: ShareCardProps) {
  const [showModal, setShowModal] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState(false)

  const handleDownload = () => {
    setDownloading(true)
    setTimeout(() => {
      setDownloading(false)
      setDownloadSuccess(true)
      setTimeout(() => setDownloadSuccess(false), 2000)
    }, 1500)
  }

  return (
    <section className="rounded-container border border-neutral-200 bg-neutral-50 p-6 md:p-8 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
      <div className="space-y-2">
        <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Share Achievements</span>
        <h3 className="font-serif text-lg font-bold text-neutral-900">
          {done ? '今日备考达成！生成打卡分享卡片' : '坚持即胜利，完成今日精读后即可打卡'}
        </h3>
        <p className="text-xs text-neutral-400 max-w-xl leading-relaxed">
          生成一张设计优本的双语排版海报，展示您的连续备考天数、已读真题篇幅与积累词汇量，随时记录并分享您每日的学术进阶。
        </p>
      </div>

      <div className="flex-none">
        <button
          onClick={() => setShowModal(true)}
          className={`h-11 px-6 rounded-btn text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs ${
            done 
              ? 'bg-accent-500 hover:bg-accent-700 text-neutral-50' 
              : 'bg-neutral-100 hover:bg-neutral-200/80 text-neutral-400 cursor-not-allowed'
          }`}
          disabled={!done}
        >
          <Share2 className="w-4 h-4" />
          <span>生成分享卡片</span>
        </button>
      </div>

      {/* Share Card Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 backdrop-blur-2xs">
          <div className="w-full max-w-lg rounded-container border border-neutral-200 bg-paper p-6 md:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-250 space-y-6">
            {/* Close Button */}
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 font-bold text-base w-6 h-6 flex items-center justify-center"
            >
              ✕
            </button>

            <div className="text-center">
              <span className="text-[10px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Share Card Generator</span>
              <h3 className="font-serif text-md font-bold text-neutral-950 mt-1">专属备考精读海报</h3>
            </div>

            {/* Poster Card Shell */}
            <div id="share-poster" className="border border-neutral-200 bg-neutral-50 p-8 rounded-card shadow-sm space-y-8 relative overflow-hidden select-none max-w-[380px] mx-auto">
              {/* Corner markings */}
              <div className="absolute top-3 left-3 text-[9px] font-mono text-neutral-300 font-semibold">REF. GAOYAN</div>
              <div className="absolute top-3 right-3 text-[9px] font-mono text-neutral-300 font-semibold">{new Date().toLocaleDateString('en-US')}</div>

              {/* Title & Slogan */}
              <div className="space-y-2 pt-2">
                <span className="text-[9px] font-mono font-bold tracking-widest text-accent-500 uppercase block">Passage Analysis Study Room</span>
                <h4 className="font-serif text-xl font-extrabold text-neutral-900 tracking-tight leading-tight">
                  考研英语真题精读自习室
                </h4>
                <div className="w-12 h-0.5 bg-accent-500" />
              </div>

              {/* Philosophical quote */}
              <div className="space-y-1 py-1 border-l-2 border-neutral-200 pl-4">
                <p className="font-serif italic text-xs text-neutral-600 leading-relaxed">
                  "The limits of my language mean the limits of my world."
                </p>
                <p className="font-sans text-[9px] font-bold text-neutral-400 uppercase tracking-widest">
                  — Ludwig Wittgenstein
                </p>
              </div>

              {/* Accomplishments Numbers */}
              <div className="grid grid-cols-3 gap-2 py-2 border-y border-neutral-200/60">
                <div className="text-center space-y-1">
                  <span className="text-[8px] font-bold text-neutral-400 block tracking-wider uppercase">已连续备考</span>
                  <div className="flex items-baseline justify-center gap-0.5">
                    <span className="font-serif text-2xl font-extrabold text-neutral-900">87</span>
                    <span className="text-[9px] font-bold text-neutral-500">天</span>
                  </div>
                </div>
                <div className="text-center space-y-1 border-x border-neutral-200/60">
                  <span className="text-[8px] font-bold text-neutral-400 block tracking-wider uppercase">累计精读真题</span>
                  <div className="flex items-baseline justify-center gap-0.5">
                    <span className="font-serif text-2xl font-extrabold text-neutral-900">32</span>
                    <span className="text-[9px] font-bold text-neutral-500">篇</span>
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <span className="text-[8px] font-bold text-neutral-400 block tracking-wider uppercase">积累核心词汇</span>
                  <div className="flex items-baseline justify-center gap-0.5">
                    <span className="font-serif text-2xl font-extrabold text-neutral-900">128</span>
                    <span className="text-[9px] font-bold text-neutral-500">个</span>
                  </div>
                </div>
              </div>

              {/* Footer info: QR & branding */}
              <div className="flex justify-between items-end pt-2">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-neutral-800 tracking-wider">安静、专注、日拱一卒</span>
                  <p className="text-[8px] text-neutral-400 leading-normal">
                    扫描二维码，和我一起精读考研真题
                  </p>
                </div>
                <div className="w-14 h-14 bg-white border border-neutral-200/60 p-1.5 rounded-lg flex items-center justify-center shadow-3xs">
                  <QrCode className="w-full h-full text-neutral-800" />
                </div>
              </div>
            </div>

            {/* Downloader controls */}
            <div className="pt-2 max-w-[380px] mx-auto space-y-3">
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="w-full h-11 bg-accent-500 hover:bg-accent-700 text-neutral-50 text-xs font-semibold flex items-center justify-center gap-2 transition-colors rounded-btn shadow-xs"
              >
                <Download className="w-4 h-4" />
                <span>{downloading ? '正在生成并下载高分辨率图片...' : '保存卡片到本地'}</span>
              </button>
              
              {downloadSuccess && (
                <div className="flex items-center justify-center gap-1.5 text-emerald-600 text-xs font-bold bg-emerald-50 border border-emerald-200/50 py-2 rounded-card animate-pulse">
                  <ShieldCheck className="w-4 h-4" />
                  <span>卡片已成功保存至本地相册！</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
