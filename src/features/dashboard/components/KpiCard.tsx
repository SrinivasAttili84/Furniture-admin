import { Link } from 'react-router'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { KpiCardModel } from '@/features/dashboard/types'
import styles from './KpiCard.module.scss'

interface KpiCardProps {
  kpi: KpiCardModel
}

export function KpiCard({ kpi }: KpiCardProps) {
  const Icon = kpi.icon
  const TrendIcon = kpi.trend === 'down' ? ArrowDownRight : ArrowUpRight

  return (
    <Link to={kpi.to} className={styles.card}>
      <div className={styles.top}>
        <span className={styles.iconWrap}>
          <Icon size={20} aria-hidden="true" />
        </span>
        <ArrowUpRight size={18} aria-hidden="true" className={styles.open} />
      </div>
      <p className={styles.label}>{kpi.label}</p>
      <p className={styles.value}>{kpi.valueText}</p>
      <p className={cn(styles.change, styles[kpi.tone])}>
        <TrendIcon size={14} aria-hidden="true" />
        <span>{kpi.changeText}</span>
        <span className={styles.compare}>{kpi.comparisonLabel}</span>
      </p>
    </Link>
  )
}
