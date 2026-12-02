import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge/Badge'
import { Card } from '@/components/ui/card/Card'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import { ORDER_STATUS_TONE } from '@/features/dashboard/constants'
import type { RecentOrder } from '@/features/dashboard/types'
import { formatCurrencyINR, formatDateLong } from '@/lib/formatters'
import styles from '@/features/dashboard/components/DashboardLists.module.scss'

const COLUMNS: DataTableColumn<RecentOrder>[] = [
  {
    id: 'order',
    header: STRINGS.dashboard.recentOrders.columns.order,
    cell: (order) => (
      <Link to={ROUTES.orders} className={styles.orderLink}>
        {order.orderNumber}
      </Link>
    ),
  },
  { id: 'customer', header: STRINGS.dashboard.recentOrders.columns.customer, cell: (order) => order.customerName },
  { id: 'date', header: STRINGS.dashboard.recentOrders.columns.date, cell: (order) => formatDateLong(order.placedAt) },
  {
    id: 'amount',
    header: STRINGS.dashboard.recentOrders.columns.amount,
    align: 'end',
    cell: (order) => formatCurrencyINR(order.amount),
  },
  {
    id: 'status',
    header: STRINGS.dashboard.recentOrders.columns.status,
    cell: (order) => (
      <Badge tone={ORDER_STATUS_TONE[order.status]} dot>
        {STRINGS.dashboard.orderStatus[order.status]}
      </Badge>
    ),
  },
]

interface RecentOrdersCardProps {
  orders?: RecentOrder[]
  isLoading: boolean
  className?: string
}

export function RecentOrdersCard({ orders, isLoading, className }: RecentOrdersCardProps) {
  return (
    <Card
      title={STRINGS.dashboard.recentOrders.title}
      description={STRINGS.dashboard.recentOrders.description}
      flush
      actions={
        <Link to={ROUTES.orders} className={styles.action}>
          {STRINGS.dashboard.recentOrders.action}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      }
      className={className}
    >
      <DataTable
        caption={STRINGS.dashboard.recentOrders.title}
        columns={COLUMNS}
        rows={orders ?? []}
        getRowId={(order) => order.id}
        isLoading={isLoading || !orders}
        loadingRows={5}
        emptyTitle={STRINGS.dashboard.recentOrders.emptyTitle}
        emptyDescription={STRINGS.dashboard.recentOrders.emptyDescription}
        embedded
      />
    </Card>
  )
}
