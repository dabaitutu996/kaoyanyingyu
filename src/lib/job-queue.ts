import { parsePaper } from '@/lib/parser'

interface ParseJob {
  paperId: string
  attempts: number
}

const queue: ParseJob[] = []
let running = false

export function enqueueParse(paperId: string) {
  queue.push({ paperId, attempts: 0 })
  if (!running) void runQueue()
}

async function runQueue() {
  running = true

  while (queue.length) {
    const job = queue.shift()!
    try {
      await parsePaper(job.paperId)
    } catch (error) {
      console.error('[parser] failed', job.paperId, error)
      if (job.attempts < 2) {
        queue.push({ ...job, attempts: job.attempts + 1 })
      }
    }
  }

  running = false
}
