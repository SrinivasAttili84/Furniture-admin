import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react'
import { cn } from '@/lib/cn'
import styles from './Popover.module.scss'

export interface PopoverTriggerProps {
  id: string
  ref: RefObject<HTMLButtonElement | null>
  onClick: () => void
  'aria-expanded': boolean
  'aria-haspopup': 'menu' | 'dialog'
  'aria-controls': string
}

export interface PopoverApi {
  open: boolean
  close: () => void
  triggerProps: PopoverTriggerProps
  panelId: string
}

interface PopoverProps {
  renderTrigger: (api: PopoverApi) => ReactNode
  renderPanel: (api: PopoverApi) => ReactNode
  align?: 'start' | 'end'
  panelRole?: 'menu' | 'dialog'
  panelClassName?: string
  className?: string
}

// Anchored, non-modal popup. Closes on outside click or Escape and returns focus to the trigger.
export function Popover({
  renderTrigger,
  renderPanel,
  align = 'end',
  panelRole = 'dialog',
  panelClassName,
  className,
}: PopoverProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const triggerId = useId()
  const panelId = useId()

  const toggle = useCallback(() => setOpen((value) => !value), [])
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const api: PopoverApi = {
    open,
    close,
    panelId,
    triggerProps: {
      id: triggerId,
      ref: triggerRef,
      onClick: toggle,
      'aria-expanded': open,
      'aria-haspopup': panelRole,
      'aria-controls': panelId,
    },
  }

  return (
    <div ref={containerRef} className={cn(styles.root, className)}>
      {renderTrigger(api)}
      {open && (
        <div
          id={panelId}
          role={panelRole}
          aria-labelledby={triggerId}
          className={cn(styles.panel, styles[align], panelClassName)}
        >
          {renderPanel(api)}
        </div>
      )}
    </div>
  )
}
