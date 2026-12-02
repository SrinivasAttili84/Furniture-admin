import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import styles from './Card.module.scss'

interface CardProps {
  title?: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  flush?: boolean
  className?: string
}

export function Card({ title, description, actions, children, flush = false, className }: CardProps) {
  const hasHeader = Boolean(title ?? actions)

  return (
    <div className={cn(styles.card, className)}>
      {hasHeader && (
        <div className={styles.header}>
          <div className={styles.heading}>
            {title && <h2 className={styles.title}>{title}</h2>}
            {description && <p className={styles.description}>{description}</p>}
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
      )}
      <div className={cn(styles.body, flush && styles.flush)}>{children}</div>
    </div>
  )
}
