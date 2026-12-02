import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import { ROUTES } from '@/constants/routes'
import { OrderStatusBadge, PaymentStatusBadge } from '@/features/orders/components/OrderBadges'
import shared from '@/features/orders/components/OrderShared.module.scss'
import type { OrderSummary } from '@/features/orders/types'
import { formatCurrencyINR, formatDateShort } from '@/lib/formatters'

const C = STRINGS.orders.columns

interface OrderTableProps {
  rows: OrderSummary[]
  total: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  filtersActive: boolean
}

export function OrderTable({ rows, total, page, pageSize, onPageChange, isLoading, errorMessage, onRetry, filtersActive }: OrderTableProps) {
  const navigate = useNavigate()
  const columns: DataTableColumn<OrderSummary>[] = [
    { id: 'order', header: C.order, cell: (row) => <span className={shared.primaryText}>{row.orderNumber}</span> },
    {
      id: 'customer',
      header: C.customer,
      cell: (row) => (
        <div className={shared.cellStack}>
          <span>{row.customerName}</span>
          <span className={shared.secondaryText}>{row.customerEmail}</span>
        </div>
      ),
    },
    { id: 'placed', header: C.placed, cell: (row) => <span className={shared.numeric}>{formatDateShort(row.placedAt)}</span> },
    { id: 'items', header: C.items, cell: (row) => STRINGS.orders.itemCount(row.itemCount) },
    { id: 'total', header: C.total, align: 'end', cell: (row) => <span className={shared.numeric}>{formatCurrencyINR(row.grandTotal)}</span> },
    {
      id: 'payment',
      header: C.payment,
      cell: (row) => (
        <div className={shared.cellStack}>
          <span>{STRINGS.orders.paymentMethods[row.paymentMethod]}</span>
          <PaymentStatusBadge status={row.paymentStatus} />
        </div>
      ),
    },
    { id: 'status', header: C.status, cell: (row) => <OrderStatusBadge status={row.status} /> },
    {
      id: 'actions',
      header: C.actions,
      align: 'end',
      cell: (row) => (
        <Button size="sm" variant="outline" onClick={() => navigate(`${ROUTES.orders}/${row.id}`)} aria-label={`${STRINGS.orders.view}: ${row.orderNumber}`}>
          {STRINGS.orders.view}
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      caption={STRINGS.orders.title}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={filtersActive ? STRINGS.orders.empty.filteredTitle : STRINGS.orders.empty.allTitle}
      emptyDescription={filtersActive ? STRINGS.orders.empty.filteredDescription : STRINGS.orders.empty.allDescription}
      pagination={{ page, pageSize, total, onPageChange }}
      embedded
    />
  )
}
