import { useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { STRINGS } from '@/constants/strings'
import { useDismissableOverlay } from '@/hooks/useDismissableOverlay'
import { cn } from '@/lib/cn'
import styles from './Drawer.module.scss'

export interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  side?: 'left' | 'right'
  variant?: 'default' | 'sidebar'
  footer?: ReactNode
  children: ReactNode
}

export function Drawer({ open, onClose, title, side = 'right', variant = 'default', footer, children }: DrawerProps) {
  const titleId = useId()
  const { containerRef } = useDismissableOverlay<HTMLDivElement>({ open, onClose })

  if (!open) return null

  return createPortal(
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          styles.drawer,
          styles[side],
          variant === 'sidebar' && styles.sidebarVariant,
        )}
      >
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <button type="button" className={styles.close} aria-label={STRINGS.common.close} onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div className={styles.body}>{children}</div>
        {footer && <footer className={styles.footer}>{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}
