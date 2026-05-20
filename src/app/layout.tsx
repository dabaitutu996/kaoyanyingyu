import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '考研英语真题阅读器',
  description: '面向考研英语考生的克制型真题阅读器',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
