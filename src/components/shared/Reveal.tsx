'use client'

import { useEffect, useRef, useState, type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface RevealProps extends HTMLAttributes<HTMLDivElement> {
  delay?: number
  once?: boolean
  threshold?: number
}

export function Reveal({
  children,
  className,
  delay = 0,
  once = true,
  threshold = 0.2,
  style,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          if (once) observer.disconnect()
          return
        }

        if (!once) setVisible(false)
      },
      { threshold, rootMargin: '0px 0px -10% 0px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [once, threshold])

  return (
    <div
      ref={ref}
      className={cn('reveal-block', visible && 'is-visible', className)}
      style={{ transitionDelay: `${delay}ms`, ...style }}
      {...props}
    >
      {children}
    </div>
  )
}
