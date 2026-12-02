import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import { AccountStatusBadge, SegmentBadge } from '@/features/customers/components/CustomerBadges'
import shared from '@/features/customers/components/CustomerShared.module.scss'
import type { CustomerSummary } from '@/features/customers/types'
import { formatCurrencyINR, formatDateShort, formatNumber } from '@/lib/formatters'

const C = STRINGS.customers.columns

interface CustomerTableProps {
  rows: CustomerSummary[]
  total: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  filtersActive: boolean
}

export function CustomerTable({ rows, total, page, pageSize, onPageChange, isLoading, errorMessage, onRetry, filtersActive }: CustomerTableProps) {
  const navigate = useNavigate()
  const columns: DataTableColumn<CustomerSummary>[] = [
    {
      id: 'customer',
      header: C.customer,
      cell: (row) => (
        <div className={shared.cellStack}>
          <span className={shared.primaryText}>{row.name}</span>
          <span className={shared.secondaryText}>{row.email}</span>
        </div>
      ),
    },
    { id: 'contact', header: C.contact, cell: (row) => <span className={shared.numeric}>{row.phone}</span> },
    { id: 'orders', header: C.orders, align: 'end', cell: (row) => <span className={shared.numeric}>{formatNumber(row.totalOrders)}</span> },
    { id: 'ltv', header: C.lifetimeValue, align: 'end', cell: (row) => <span className={shared.numeric}>{formatCurrencyINR(row.lifetimeValue)}</span> },
    {
      id: 'last',
      header: C.lastOrder,
      cell: (row) => (row.lastOrderAt ? <span className={shared.numeric}>{formatDateShort(row.lastOrderAt)}</span> : <span className={shared.secondaryText}>{STRINGS.customers.neverOrdered}</span>),
    },
    { id: 'segment', header: C.segment, cell: (row) => <SegmentBadge segment={row.segment} /> },
    { id: 'status', header: C.status, cell: (row) => <AccountStatusBadge status={row.accountStatus} /> },
    {
      id: 'actions',
      header: C.actions,
      align: 'end',
      cell: (row) => (
        <Button size="sm" variant="outline" onClick={() => navigate(`${ROUTES.customers}/${row.id}`)} aria-label={`${STRINGS.customers.view}: ${row.name}`}>
          {STRINGS.customers.view}
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      caption={STRINGS.customers.title}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={filtersActive ? STRINGS.customers.empty.filteredTitle : STRINGS.customers.empty.allTitle}
      emptyDescription={filtersActive ? STRINGS.customers.empty.filteredDescription : STRINGS.customers.empty.allDescription}
      pagination={{ page, pageSize, total, onPageChange }}
      embedded
    />
  )
}
