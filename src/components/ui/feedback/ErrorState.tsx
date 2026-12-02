import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { STRINGS } from '@/constants/strings'
import { cn } from '@/lib/cn'
import styles from './Feedback.module.scss'

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
}

export function ErrorState({
  title = STRINGS.states.errorTitle,
  description = STRINGS.states.errorDescription,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className={styles.state} role="alert">
      <div className={cn(styles.iconWrap, styles.errorIcon)}>
        <AlertTriangle size={26} aria-hidden="true" />
      </div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      {onRetry && (
        <div className={styles.action}>
          <Button variant="outline" onClick={onRetry}>
            {STRINGS.common.retry}
          </Button>
        </div>
      )}
    </div>
  )
}
