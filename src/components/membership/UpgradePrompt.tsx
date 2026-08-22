'use client'

import { Button, Modal } from '@heroui/react'

interface UpgradePromptProps {
  open: boolean
  onClose: () => void
}

export function UpgradePrompt({ open, onClose }: UpgradePromptProps) {
  return (
    <Modal>
      <Modal.Backdrop isOpen={open} onOpenChange={onClose} className="bg-black/30">
        <Modal.Container size="sm" placement="center">
          <Modal.Dialog className="w-full max-w-md rounded-[28px] border border-border bg-paper p-6 shadow-xl">
            <Modal.CloseTrigger />
            <Modal.Body className="mt-3">
              <p className="font-sans text-sm uppercase tracking-[0.14em] text-ink-muted">V1 UI Shell</p>
              <h3 className="mt-3 text-2xl font-semibold text-ink">付费功能开发中</h3>
              <p className="mt-3 text-sm leading-7 text-ink-light">敬请期待。当前版本已经保留了会员页、定价页和订单接口骨架，等支付资质到位后可直接启用。</p>
              <div className="mt-6">
                <Button onPress={onClose} variant="primary">知道了</Button>
              </div>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}
