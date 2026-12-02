import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { STRINGS } from '@/constants/strings'
import { cn } from '@/lib/cn'
import styles from './Feedback.module.scss'

interface EmptyStateProps {
  title?: string
  description?: string
  icon?: ReactNode
  action?: ReactNode
  className?: string
}

export function EmptyState({
  title = STRINGS.states.emptyTitle,
  description = STRINGS.states.emptyDescription,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn(styles.state, className)}>
      <div className={styles.iconWrap}>{icon ?? <Inbox size={26} aria-hidden="true" />}</div>
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
