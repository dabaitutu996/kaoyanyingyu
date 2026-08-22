'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { usePathname } from 'next/navigation'
import { BookOpen, Upload, Calendar, BookMarked, User } from 'lucide-react'

export function BottomBar() {
  const pathname = usePathname()

  if (pathname && pathname.startsWith('/reader')) {
    return null
  }

  const tabs = [
    {
      label: '首页',
      href: '/',
      icon: BookOpen,
      active: pathname === '/' || pathname.startsWith('/reader')
    },
    {
      label: '上传',
      href: '/upload',
      icon: Upload,
      active: pathname.startsWith('/upload')
    },
    {
      label: '打卡',
      href: '/checkin',
      icon: Calendar,
      active: pathname.startsWith('/checkin')
    },
    {
      label: '生词本',
      href: '/wordbook',
      icon: BookMarked,
      active: pathname.startsWith('/wordbook')
    },
    {
      label: '我的',
      href: '/membership',
      icon: User,
      active: pathname.startsWith('/membership') || pathname.startsWith('/history')
    }
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden h-16 bg-paper/90 backdrop-blur-md border-t border-border shadow-xs flex items-center justify-around pb-safe">
      {tabs.map((tab) => {
        const Icon = tab.icon
        return (
          <Link
            key={tab.label}
            href={tab.href as Route}
            className="flex flex-col items-center justify-center flex-1 h-full py-1 text-center select-none"
          >
            <div className={`transition-colors duration-200 ${
              tab.active ? 'text-accent' : 'text-ink-muted'
            }`}>
              <Icon className="w-5.5 h-5.5 stroke-[1.8]" />
            </div>
            <span className={`text-[10px] mt-1 transition-colors duration-200 ${
              tab.active ? 'text-accent font-medium' : 'text-ink-muted'
            }`}>
              {tab.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
