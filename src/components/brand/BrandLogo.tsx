import { Armchair } from 'lucide-react'
import { STRINGS } from '@/constants/strings'
import { cn } from '@/lib/cn'
import styles from './BrandLogo.module.scss'

interface BrandLogoProps {
  tone?: 'light' | 'dark'
  compact?: boolean
  showTagline?: boolean
  className?: string
}

export function BrandLogo({ tone = 'light', compact = false, showTagline = false, className }: BrandLogoProps) {
  return (
    <div className={cn(styles.logo, styles[tone], compact && styles.compact, className)}>
      <span className={styles.mark} aria-hidden="true">
        <Armchair size={20} />
      </span>
      <span className={styles.text}>
        <span className={styles.word}>{STRINGS.app.name}</span>
        {showTagline && <span className={styles.tagline}>{STRINGS.app.portal}</span>}
      </span>
    </div>
  )
}
