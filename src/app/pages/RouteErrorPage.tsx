import { ErrorState } from '@/components/ui/feedback/ErrorState'
import { STRINGS } from '@/constants/strings'
import styles from './StatePage.module.scss'

export function RouteErrorPage() {
  return (
    <div className={styles.fullPage}>
      <ErrorState description={STRINGS.states.errorDescription} onRetry={() => window.location.reload()} />
    </div>
  )
}
