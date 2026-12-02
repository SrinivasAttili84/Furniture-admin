import type { KeyboardEvent, ReactNode } from 'react'
import { Popover } from '@/components/ui/popover/Popover'
import { cn } from '@/lib/cn'
import styles from './Dropdown.module.scss'

export interface DropdownItem {
  id: string
  label: string
  icon?: ReactNode
  tone?: 'default' | 'danger'
  disabled?: boolean
  onSelect: () => void
}

interface DropdownProps {
  ariaLabel: string
  trigger: ReactNode
  items: DropdownItem[]
  header?: ReactNode
  align?: 'start' | 'end'
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  const menuItems = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'),
  )
  if (menuItems.length === 0) return
  event.preventDefault()
  const currentIndex = menuItems.indexOf(document.activeElement as HTMLButtonElement)
  const nextIndex =
    event.key === 'ArrowDown'
      ? (currentIndex + 1) % menuItems.length
      : (currentIndex - 1 + menuItems.length) % menuItems.length
  menuItems[nextIndex]?.focus()
}

export function Dropdown({ ariaLabel, trigger, items, header, align = 'end' }: DropdownProps) {
  return (
    <Popover
      align={align}
      panelRole="menu"
      panelClassName={styles.menu}
      renderTrigger={(api) => (
        <button type="button" className={styles.trigger} aria-label={ariaLabel} {...api.triggerProps}>
          {trigger}
        </button>
      )}
      renderPanel={(api) => (
        <div onKeyDown={moveFocus}>
          {header && <div className={styles.header}>{header}</div>}
          {items.map((item, index) => (
            <div key={item.id}>
              {item.tone === 'danger' && index > 0 && <div className={styles.separator} role="separator" />}
              <button
                type="button"
                role="menuitem"
                className={cn(styles.item, item.tone === 'danger' && styles.danger)}
                disabled={item.disabled}
                autoFocus={index === 0}
                onClick={() => {
                  item.onSelect()
                  api.close()
                }}
              >
                {item.icon && <span className={styles.icon}>{item.icon}</span>}
                {item.label}
              </button>
            </div>
          ))}
        </div>
      )}
    />
  )
}
