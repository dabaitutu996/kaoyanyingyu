'use client'

import { useState } from 'react'

interface ReadOnlySectionProps {
  passage: string
  referenceText: string | null
  kind: 'translation' | 'writing'
}

export function ReadOnlySection({
  passage,
  referenceText,
  kind,
}: ReadOnlySectionProps) {
  const [showReference, setShowReference] = useState(false)

  return (
    <article className="flex flex-col gap-4">
      <section className="rounded-[28px] border border-border bg-paper p-6 text-[1.02rem] leading-8 text-ink shadow-sm whitespace-pre-wrap">
        {passage}
      </section>

      {referenceText ? (
        <section className="rounded-[28px] border border-border bg-paper p-5 shadow-sm">
          <button
            onClick={() => setShowReference((value) => !value)}
            className="text-sm font-medium text-accent"
          >
            {showReference
              ? '收起参考内容'
              : kind === 'translation'
                ? '查看参考译文'
                : '查看参考范文'}
          </button>
          {showReference ? (
            <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-ink-light">{referenceText}</div>
          ) : null}
        </section>
      ) : null}
    </article>
  )
}
