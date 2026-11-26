// A paper slip that asks before anything destructive. Native <dialog>: focus trap, Esc to cancel.
import { useEffect, useRef } from 'react'
import './Confirm.css'

type Props = {
  open: boolean
  title: string
  body: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function Confirm({ open, title, body, confirmLabel, onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal?.()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      className="confirm"
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      onClick={(e) => e.target === ref.current && onCancel()}
    >
      <p id="confirm-title" className="confirm-title">
        {title}
      </p>
      <p className="confirm-body">{body}</p>
      <div className="confirm-keys">
        <button type="button" className="key" onClick={onCancel} autoFocus>
          Cancel
        </button>
        <button type="button" className="key" data-primary onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
