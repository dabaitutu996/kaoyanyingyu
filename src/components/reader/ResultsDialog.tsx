import type { Passage } from "@/data/sample-data"
import { Button, Modal } from "@heroui/react"

interface ResultsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  passages: Passage[]
  answers: Record<number, string>
}

export function ResultsDialog({ open, onOpenChange, passages, answers }: ResultsDialogProps) {
  let total = 0
  let correct = 0
  let unanswered = 0
  const details: { id: number; status: string; correct: string; yours?: string }[] = []

  passages.forEach((p) => {
    p.questions.forEach((q) => {
      total++
      const ans = answers[q.id]
      if (!ans) {
        unanswered++
        details.push({ id: q.id, status: "未作答", correct: q.answer })
      } else if (ans === q.answer) {
        correct++
        details.push({ id: q.id, status: "正确", correct: q.answer, yours: ans })
      } else {
        details.push({ id: q.id, status: "错误", correct: q.answer, yours: ans })
      }
    })
  })

  const wrong = total - correct - unanswered
  const pct = total ? Math.round((correct / total) * 100) : 0

  return (
    <Modal>
      <Modal.Backdrop isOpen={open} onOpenChange={onOpenChange} className="bg-black/50 backdrop-blur-[3px]">
        <Modal.Container size="sm" placement="center">
          <Modal.Dialog className="bg-paper rounded-2xl shadow-xl min-w-[340px] max-w-[480px] overflow-hidden border border-border">
            <Modal.CloseTrigger />
            <Modal.Header className="px-6 py-4 border-b border-border font-sans text-[0.92rem] font-semibold text-ink">
              <Modal.Heading>考试结果</Modal.Heading>
            </Modal.Header>
            <Modal.Body className="px-6 py-5 text-sm">
              <div className="text-center mb-5">
                <div
                  className="text-[2.4rem] font-extrabold font-sans tabular-nums"
                  style={{ color: pct >= 60 ? "var(--color-correct)" : "var(--color-wrong)" }}
                >
                  {pct}<span className="text-[1rem] ml-1">分</span>
                </div>
                <div className="text-ink-muted text-[0.82rem] mt-1">
                  正确率 {correct}/{total}
                </div>
              </div>
              <div className="flex justify-center gap-6 mb-5 text-[0.82rem] font-sans">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-correct" />
                  正确: {correct}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-wrong" />
                  错误: {wrong}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-ink-muted" />
                  未答: {unanswered}
                </span>
              </div>
              <table className="w-full border-collapse text-[0.8rem]">
                <thead>
                  <tr className="bg-surface">
                    <th className="px-2 py-2 text-left font-sans font-medium text-ink-muted">题号</th>
                    <th className="px-2 py-2 text-center font-sans font-medium text-ink-muted">你的答案</th>
                    <th className="px-2 py-2 text-center font-sans font-medium text-ink-muted">正确答案</th>
                    <th className="px-2 py-2 text-center font-sans font-medium text-ink-muted">结果</th>
                  </tr>
                </thead>
                <tbody>
                  {details.map((d) => {
                    const color =
                      d.status === "正确"
                        ? "var(--color-correct)"
                        : d.status === "错误"
                          ? "var(--color-wrong)"
                          : "var(--color-ink-muted)"
                    return (
                      <tr key={d.id} className="border-b border-border/50 last:border-0">
                        <td className="px-2 py-2 font-sans font-medium">{d.id}</td>
                        <td className="px-2 py-2 text-center font-mono">{d.yours || "\u2014"}</td>
                        <td className="px-2 py-2 text-center font-mono font-semibold">{d.correct}</td>
                        <td className="px-2 py-2 text-center font-sans font-medium" style={{ color }}>
                          {d.status}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </Modal.Body>
            <Modal.Footer className="px-6 py-4 text-right border-t border-border bg-surface">
              <Button onPress={() => onOpenChange(false)}>
                关闭
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}
