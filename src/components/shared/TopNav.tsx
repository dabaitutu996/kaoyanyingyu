'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Route } from 'next'
import { useRouter, usePathname } from 'next/navigation'
import { Flame, Sparkles, User, LogOut, BookOpen, Layers, History, Calendar, CheckSquare, PlusCircle, Sun, Moon } from 'lucide-react'
import { Dropdown, Button } from '@heroui/react'

interface NavUser {
  id?: string
  phone: string | null
  nickname: string | null
  targetExam: string | null
  targetYear: number | null
  isPremium?: boolean
  streakDays?: number
}

interface TopNavProps {
  breadcrumbs?: Array<{ label: string; href?: string }>
  user?: NavUser | null
}

export function TopNav({ breadcrumbs, user: propUser }: TopNavProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [scrolled, setScrolled] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const saved = localStorage.getItem('theme')
    const initialTheme = saved === 'dark' || (saved !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light'
    const t = setTimeout(() => {
      setTheme(initialTheme)
    }, 0)
    return () => clearTimeout(t)
  }, [])

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(nextTheme)
    localStorage.setItem('theme', nextTheme)
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark')
      document.documentElement.setAttribute('data-theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      document.documentElement.setAttribute('data-theme', 'light')
    }
  }
  
  // Try to load user from localStorage if not provided (fallback for offline mode)
  const [user, setUser] = useState<NavUser | null>(propUser || null)

  useEffect(() => {
    const initUser = () => {
      if (!propUser && typeof window !== 'undefined') {
        try {
          const stored = localStorage.getItem('dev_user_mock')
          if (stored) {
            setUser(JSON.parse(stored))
          } else {
            // Default mock user
            setUser({
              phone: '13800000000',
              nickname: '考研战士',
              targetExam: 'english_1',
              targetYear: 2026,
              isPremium: true,
              streakDays: 14
            })
          }
        } catch {
          // Ignore parse errors
        }
      } else if (propUser) {
        setUser({
          ...propUser,
          isPremium: true, // Default to premium for prototype display
          streakDays: propUser.streakDays || 14
        })
      }
    }

    const timer = setTimeout(initUser, 0)
    return () => clearTimeout(timer)
  }, [propUser])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = async () => {
    // Perform mock logout
    if (typeof window !== 'undefined') {
      localStorage.removeItem('dev_user_mock')
      // Call endpoint to clear session
      await fetch('/api/dev/logout', { method: 'POST' }).catch(() => {})
      document.cookie = 'dev_user=; Max-Age=0; path=/'
      document.cookie = 'session_token=; Max-Age=0; path=/'
    }
    router.push('/login')
    router.refresh()
  }

  // Determine breadcrumbs automatically if not explicitly provided
  const getBreadcrumbs = () => {
    if (breadcrumbs) return breadcrumbs
    
    const parts = pathname.split('/').filter(Boolean)
    if (parts.length === 0) return []

    const list: Array<{ label: string; href?: string }> = []
    
    if (parts[0] === 'reader') {
      const year = parts[1] || '2024'
      const exam = parts[2] === 'english-1' ? '英语一' : parts[2] === 'english-2' ? '英语二' : parts[2] || '英语一'
      const sectionMap: Record<string, string> = {
        'reading_text_1': '阅读 Text 1',
        'reading_text_2': '阅读 Text 2',
        'reading_text_3': '阅读 Text 3',
        'reading_text_4': '阅读 Text 4',
        'cloze': '完形填空',
        'translation': '翻译',
        'writing': '作文',
        'new_question': '新题型'
      }
      const section = sectionMap[parts[3]] || parts[3] || '阅读'
      list.push({ label: year, href: '/' })
      list.push({ label: exam, href: '/' })
      list.push({ label: section })
    } else if (parts[0] === 'upload') {
      list.push({ label: '上传解析', href: '/upload' })
    } else if (parts[0] === 'checkin') {
      list.push({ label: '打卡中心', href: '/checkin' })
    } else if (parts[0] === 'wordbook') {
      list.push({ label: '生词本', href: '/wordbook' })
    } else if (parts[0] === 'history') {
      list.push({ label: '答题历史', href: '/history' })
    } else if (parts[0] === 'membership') {
      list.push({ label: '会员中心', href: '/membership' })
    } else if (parts[0] === 'library') {
      list.push({ label: '个人试卷库', href: '/library' })
    }
    
    return list
  }

  const activeBreadcrumbs = getBreadcrumbs()

  if (pathname && pathname.startsWith('/reader')) {
    return null
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'h-12 bg-paper/80 backdrop-blur-md border-b border-border shadow-xs'
          : 'h-14 bg-paper/90 backdrop-blur-md border-b border-border/80'
      }`}
    >
      <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between">
        
        {/* Left: Brand logo & Breadcrumbs */}
        <div className="flex items-center gap-4">
          <Link href={user ? '/' : '/login'} className="font-serif text-sm font-semibold tracking-wider text-accent hover:text-accent-hover transition-colors">
            EXAM READER
          </Link>
          
          {activeBreadcrumbs.length > 0 && (
            <div className="hidden md:flex items-center gap-2 text-xs text-ink-muted font-medium">
              <span>·</span>
              {activeBreadcrumbs.map((crumb, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  {crumb.href ? (
                    <Link href={crumb.href as Route} className="hover:text-ink transition-colors">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-ink-light font-semibold">{crumb.label}</span>
                  )}
                  {idx < activeBreadcrumbs.length - 1 && <span>›</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Actions & Profile */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* Membership chip */}
              <Link href="/membership">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold select-none transition-transform hover:scale-102 ${
                  user.isPremium 
                    ? 'bg-accent-bg text-accent border border-accent/20' 
                    : 'bg-neutral-100/30 text-ink-muted border border-border'
                }`}>
                  <Sparkles className="w-3 h-3" />
                  {user.isPremium ? 'Premium' : 'Free'}
                </span>
              </Link>

              {/* Import Private Paper Button */}
              <Button
                variant="primary"
                size="sm"
                className="hidden sm:flex h-7.5 px-3.5 rounded-full text-[11px] font-bold tracking-wide select-none gap-1 bg-accent hover:bg-accent-hover text-white transition-colors"
                /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                render={(domProps: any) => <Link {...domProps} href="/upload" />}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>导入试卷</span>
              </Button>

              {/* Checkin Flame */}
              <Link href="/checkin" className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-ink-light hover:bg-surface-hover hover:text-accent transition-all select-none">
                <Flame className={`w-4.5 h-4.5 ${user.streakDays ? 'text-accent fill-accent/10' : 'text-ink-muted'}`} />
                <span className="font-mono text-xs font-bold leading-none">{user.streakDays || 0}d</span>
              </Link>

              {/* Theme Toggle */}
              <Button
                aria-label="Toggle Theme"
                variant="tertiary"
                isIconOnly
                onPress={toggleTheme}
                className="w-8 h-8 rounded-md hover:bg-surface-hover text-ink-light hover:text-accent transition-all select-none"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>

              {/* Divider */}
              <span className="w-px h-4 bg-border" />

              {/* Avatar Dropdown */}
              <Dropdown>
                <Button
                  aria-label="User Menu"
                  variant="tertiary"
                  isIconOnly
                  className="w-8 h-8 rounded-full border border-border bg-surface hover:bg-surface-hover text-ink-light transition-colors"
                >
                  <User className="w-4 h-4" />
                </Button>
                <Dropdown.Popover className="w-48 bg-paper border border-border shadow-md rounded-card py-1.5 z-50">
                  <Dropdown.Menu
                    onAction={(key) => {
                      if (key === 'logout') {
                        void handleLogout()
                      } else {
                        router.push(key as Route)
                      }
                    }}
                  >
                    <Dropdown.Section>
                      <div className="px-3.5 py-2 border-b border-border mb-1.5 select-none">
                        <p className="text-xs text-ink-muted">当前账号</p>
                        <p className="text-sm font-semibold text-ink-light truncate">{user.phone || '未设置手机号'}</p>
                      </div>
                    </Dropdown.Section>

                    <Dropdown.Item id="/" textValue="试卷库首页">
                      <div className="flex items-center gap-2 text-xs text-ink-light">
                        <BookOpen className="w-4 h-4 text-ink-muted" />
                        试卷库首页
                      </div>
                    </Dropdown.Item>

                    <Dropdown.Item id="/library" textValue="个人试卷库">
                      <div className="flex items-center gap-2 text-xs text-ink-light">
                        <Layers className="w-4 h-4 text-ink-muted" />
                        个人试卷库
                      </div>
                    </Dropdown.Item>

                    <Dropdown.Item id="/wordbook" textValue="我的生词本">
                      <div className="flex items-center gap-2 text-xs text-ink-light">
                        <CheckSquare className="w-4 h-4 text-ink-muted" />
                        我的生词本
                      </div>
                    </Dropdown.Item>

                    <Dropdown.Item id="/history" textValue="答题历史">
                      <div className="flex items-center gap-2 text-xs text-ink-light">
                        <History className="w-4 h-4 text-ink-muted" />
                        答题历史
                      </div>
                    </Dropdown.Item>

                    <Dropdown.Item id="/checkin" textValue="打卡中心">
                      <div className="flex items-center gap-2 text-xs text-ink-light">
                        <Calendar className="w-4 h-4 text-ink-muted" />
                        打卡中心
                      </div>
                    </Dropdown.Item>

                    <Dropdown.Item id="/upload" textValue="解析编辑器">
                      <div className="flex items-center gap-2 text-xs text-ink-light">
                        <PlusCircle className="w-4 h-4 text-ink-muted" />
                        解析编辑器
                      </div>
                    </Dropdown.Item>

                    <Dropdown.Item id="logout" textValue="退出登录" variant="danger" className="mt-1.5 border-t border-border pt-1.5">
                      <div className="flex items-center gap-2 text-xs text-danger">
                        <LogOut className="w-4 h-4" />
                        退出登录
                      </div>
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown.Popover>
              </Dropdown>
            </>
          ) : (
            <Button
              size="sm"
              variant="primary"
              /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
              render={(domProps: any) => <Link {...domProps} href="/login" />}
              className="text-xs font-semibold tracking-wide"
            >
              登录 / 注册
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
