import { Link } from 'react-router'
import { ArrowRight, RotateCcw, ShoppingBag, UserPlus, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/card/Card'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import type { CustomerActivity, CustomerActivityType } from '@/features/dashboard/types'
import { cn } from '@/lib/cn'
import { formatCurrencyINR, formatRelativeTime } from '@/lib/formatters'
import styles from '@/features/dashboard/components/DashboardLists.module.scss'

const ACTIVITY_ICON: Record<CustomerActivityType, LucideIcon> = {
  order: ShoppingBag,
  signup: UserPlus,
  return: RotateCcw,
}

interface CustomerActivityCardProps {
  activity?: CustomerActivity[]
  isLoading: boolean
  className?: string
}

export function CustomerActivityCard({ activity, isLoading, className }: CustomerActivityCardProps) {
  return (
    <Card
      title={STRINGS.dashboard.activity.title}
      description={STRINGS.dashboard.activity.description}
      actions={
        <Link to={ROUTES.customers} className={styles.action}>
          {STRINGS.dashboard.activity.action}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      }
      className={className}
    >
      {isLoading || !activity ? (
        <div className={styles.loadingRows}>
          <Skeleton height={40} />
          <Skeleton height={40} />
          <Skeleton height={40} />
        </div>
      ) : activity.length === 0 ? (
        <EmptyState
          title={STRINGS.dashboard.activity.emptyTitle}
          description={STRINGS.dashboard.activity.emptyDescription}
        />
      ) : (
        <ul className={styles.list}>
          {activity.map((item) => {
            const Icon = ACTIVITY_ICON[item.type]
            return (
              <li key={item.id} className={styles.activityRow}>
                <span className={cn(styles.activityIcon, styles[item.type])}>
                  <Icon size={16} aria-hidden="true" />
                </span>
                <div className={styles.rowBody}>
                  <p className={styles.activityText}>
                    <strong>{item.customerName}</strong> {item.description}
                  </p>
                  <p className={styles.activityMeta}>
                    <time dateTime={item.occurredAt}>{formatRelativeTime(item.occurredAt)}</time>
                    {item.amount !== undefined && <> · {formatCurrencyINR(item.amount)}</>}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
