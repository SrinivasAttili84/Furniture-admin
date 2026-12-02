import { Link } from 'react-router'
import { AlertTriangle, ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge/Badge'
import { Card } from '@/components/ui/card/Card'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import type { InventoryAlert } from '@/features/dashboard/types'
import { cn } from '@/lib/cn'
import styles from '@/features/dashboard/components/DashboardLists.module.scss'

interface InventoryAlertsCardProps {
  alerts?: InventoryAlert[]
  isLoading: boolean
  className?: string
}

export function InventoryAlertsCard({ alerts, isLoading, className }: InventoryAlertsCardProps) {
  return (
    <Card
      title={STRINGS.dashboard.inventory.title}
      description={STRINGS.dashboard.inventory.description}
      actions={
        <Link to={ROUTES.inventory} className={styles.action}>
          {STRINGS.dashboard.inventory.action}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      }
      className={className}
    >
      {isLoading || !alerts ? (
        <div className={styles.loadingRows}>
          <Skeleton height={44} />
          <Skeleton height={44} />
        </div>
      ) : alerts.length === 0 ? (
        <EmptyState
          title={STRINGS.dashboard.inventory.emptyTitle}
          description={STRINGS.dashboard.inventory.emptyDescription}
        />
      ) : (
        <ul className={styles.list}>
          {alerts.map((alert) => {
            const isOut = alert.severity === 'out'
            return (
              <li key={alert.id}>
                <Link to={ROUTES.inventory} className={styles.rowLink}>
                  <span className={cn(styles.alertIcon, isOut ? styles.alertOut : styles.alertLow)}>
                    <AlertTriangle size={16} aria-hidden="true" />
                  </span>
                  <span className={styles.rowBody}>
                    <span className={styles.rowTitle}>{alert.productName}</span>
                    <span className={styles.rowMeta}>{alert.warehouse}</span>
                  </span>
                  <Badge tone={isOut ? 'danger' : 'warning'}>
                    {isOut ? STRINGS.dashboard.inventory.outOfStock : STRINGS.dashboard.inventory.lowStock(alert.stock)}
                  </Badge>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
