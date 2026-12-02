import { cn } from '@/lib/cn'
import styles from './SeriesToggle.module.scss'

interface SeriesToggleProps {
  label: string
  color: string
  active: boolean
  onToggle: () => void
}

// Legend control that shows or hides a chart series. Keyboard and screen-reader friendly.
export function SeriesToggle({ label, color, active, onToggle }: SeriesToggleProps) {
  return (
    <button
      type="button"
      className={cn(styles.toggle, !active && styles.inactive)}
      aria-pressed={active}
      onClick={onToggle}
    >
      <span className={styles.swatch} style={{ background: color }} aria-hidden="true" />
      {label}
    </button>
  )
}
