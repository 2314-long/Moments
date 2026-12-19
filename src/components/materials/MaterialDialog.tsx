import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export function MaterialDialog({ title, subtitle, children, onCancel }: {
  title: string; subtitle: string; children: ReactNode; onCancel: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  return createPortal(
    <dialog ref={dialog} aria-label={title} className="material-modal"
      onKeyDown={event => event.stopPropagation()} onCancel={onCancel}
      onPointerDown={event => { if (event.target === event.currentTarget) onCancel() }}>
      <section className="material-body">
        <header><h2>{title}</h2><span>{subtitle}</span>
          <button type="button" aria-label="关闭" onClick={onCancel}><X size={19} /></button>
        </header>
        {children}
      </section>
    </dialog>, document.body,
  )
}
