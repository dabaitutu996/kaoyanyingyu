'use client'

import { useState } from 'react'
import { Button } from '@heroui/react'
import { Volume2, Trash2, CheckSquare, Square, Search } from 'lucide-react'

interface WordListProps {
  entries: Array<{ word: string; note: string | null; sourceContext: string | null; phonetic?: string }>
  onDelete: (word: string) => void
}

export function WordList({ entries, onDelete }: WordListProps) {
  const [selectedWords, setSelectedWords] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterMode, setFilterMode] = useState<'all' | 'hasNote'>('all')

  // Speak word out loud using Web Speech API
  const speakWord = (word: string) => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const utterance = new SpeechSynthesisUtterance(word)
      utterance.lang = 'en-US'
      window.speechSynthesis.speak(utterance)
    }
  }

  const toggleSelect = (word: string) => {
    setSelectedWords((prev) =>
      prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word]
    )
  }

  const selectAll = () => {
    if (selectedWords.length === filteredEntries.length) {
      setSelectedWords([])
    } else {
      setSelectedWords(filteredEntries.map((e) => e.word))
    }
  }

  // Generate mock entries if empty for visualization
  const displayEntries = entries.length > 0 ? entries : [
    {
      word: 'polarization',
      phonetic: '[ˌpoʊlərəˈzeɪʃn]',
      note: 'n. 两极分化，极化',
      sourceContext: 'However, in recent years, the escalating polarization of judicial nominations has challenged this ideal.'
    },
    {
      word: 'insulate',
      phonetic: '[ˈɪnsəleɪt]',
      note: 'vt. 使隔离，使孤立；使绝缘',
      sourceContext: '...judges are appointed for life, a tenure designed to insulate them from political pressures.'
    },
    {
      word: 'scaffolding',
      phonetic: '[ˈskæfəldɪŋ]',
      note: 'n. 脚手架；支架，支撑机制',
      sourceContext: 'The study emphasizes that AI should serve as an intellectual scaffolding rather than a cognitive surrogate...'
    },
    {
      word: 'surrogate',
      phonetic: '[ˈsɜːrəɡət]',
      note: 'n. 替代物，代理人 adj. 替代的 vt. 代理',
      sourceContext: 'The study emphasizes that AI should serve as an intellectual scaffolding rather than a cognitive surrogate...'
    }
  ]

  const filteredEntries = displayEntries.filter((entry) => {
    const matchesSearch = entry.word.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (entry.note && entry.note.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesFilter = filterMode === 'all' || (filterMode === 'hasNote' && entry.note)
    return matchesSearch && matchesFilter
  })

  return (
    <div className="space-y-4">
      {/* Search and Filters Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-surface-hover/50 p-4 border border-border">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索生词、释义..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-paper border border-border text-sm focus:outline-none focus:border-accent text-ink"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={filterMode === 'all' ? 'primary' : 'secondary'}
            onPress={() => setFilterMode('all')}
            className="rounded-full px-3.5"
          >
            全部
          </Button>
          <Button
            size="sm"
            variant={filterMode === 'hasNote' ? 'primary' : 'secondary'}
            onPress={() => setFilterMode('hasNote')}
            className="rounded-full px-3.5"
          >
            有备注
          </Button>
          {filteredEntries.length > 0 && (
            <Button
              size="sm"
              variant="secondary"
              onPress={selectAll}
              className="rounded-full px-3.5 flex items-center gap-1"
            >
              {selectedWords.length === filteredEntries.length ? '取消全选' : '全选'}
            </Button>
          )}
        </div>
      </div>

      {/* Kindle-style list */}
      <div className="grid gap-4">
        {filteredEntries.map((entry) => {
          const isSelected = selectedWords.includes(entry.word)
          return (
            <div 
              key={entry.word} 
              className={`rounded-2xl border p-5 transition-all duration-300 ${
                isSelected 
                  ? 'border-accent bg-accent-bg shadow-xs' 
                  : 'border-border bg-paper hover:border-border/80'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <button 
                    onClick={() => toggleSelect(entry.word)}
                    className="mt-1 text-ink-muted hover:text-accent transition-colors"
                  >
                    {isSelected ? (
                      <CheckSquare className="h-5 w-5 text-accent" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-xl font-bold text-ink tracking-tight">{entry.word}</h3>
                      <span className="text-xs font-mono text-ink-muted bg-surface-hover px-2 py-0.5 rounded-md">
                        {entry.phonetic || `[/${entry.word}/]`}
                      </span>
                      <button
                        onClick={() => speakWord(entry.word)}
                        className="rounded-full p-1 bg-accent-bg text-accent hover:bg-accent-bg/80 transition-colors"
                        title="发音"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {entry.note ? (
                      <div className="mt-2 text-sm text-ink-light font-medium">
                        {entry.note}
                      </div>
                    ) : (
                      <div className="mt-2 text-xs italic text-ink-muted">暂未添加释义说明</div>
                    )}

                    {entry.sourceContext && (
                      <div className="mt-3.5 rounded-xl border border-border bg-surface-hover/20 p-3 text-xs leading-relaxed text-ink-light font-serif border-l-2 border-l-accent italic">
                        "{entry.sourceContext}"
                      </div>
                    )}
                  </div>
                </div>

                <Button 
                  variant="ghost" 
                  onPress={() => onDelete(entry.word)}
                  className="text-ink-muted hover:text-danger hover:bg-danger/10 rounded-full h-8 w-8 flex items-center justify-center"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        })}

        {filteredEntries.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-border p-8 text-center text-ink-muted">
            暂无生词匹配当前过滤条件。
          </div>
        ) : null}
      </div>

      {/* Batch Actions Floating Panel at bottom */}
      {selectedWords.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 rounded-full bg-paper border border-border text-ink px-6 py-3.5 shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-bottom-5">
          <span className="text-xs font-medium">已选择 <strong className="text-accent font-mono text-sm">{selectedWords.length}</strong> 个生词</span>
          <div className="h-4 w-[1px] bg-border" />
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onPress={() => {
                // Mock export batch selection
                alert(`正在打包导出 ${selectedWords.length} 个单词...`)
              }}
              className="bg-surface-hover hover:bg-surface-hover/80 text-ink border border-border rounded-full h-8 px-4"
            >
              导出选中
            </Button>
            <Button
              size="sm"
              variant="danger"
              onPress={() => {
                if (confirm(`确定要删除选中的 ${selectedWords.length} 个单词吗？`)) {
                  selectedWords.forEach(onDelete)
                  setSelectedWords([])
                }
              }}
              className="rounded-full h-8 px-4"
            >
              批量删除
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

