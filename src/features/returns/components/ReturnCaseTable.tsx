import { Check, X } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/badge/Badge'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import type { ReturnCase, CaseStatus, RefundStatus } from '@/features/returns/types'
import { formatCurrencyINR, formatDateShort } from '@/lib/formatters'
import shared from '@/features/returns/components/ReturnsShared.module.scss'

const R = STRINGS.returns

const STATUS_TONE: Record<CaseStatus, BadgeTone> = {
  requested: 'pending',
  approved: 'success',
  rejected: 'danger',
  completed: 'info',
}
const REFUND_TONE: Record<RefundStatus, BadgeTone> = {
  not_applicable: 'neutral',
  pending: 'warning',
  processed: 'success',
}

interface ReturnCaseTableProps {
  rows: ReturnCase[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  filtersActive: boolean
  refundsTab: boolean
  busy: boolean
  onApprove: (item: ReturnCase) => void
  onReject: (item: ReturnCase) => void
  onComplete: (item: ReturnCase) => void
  onRefund: (item: ReturnCase) => void
}

export function ReturnCaseTable(props: ReturnCaseTableProps) {
  const { rows, isLoading, errorMessage, onRetry, filtersActive, refundsTab, busy, onApprove, onReject, onComplete, onRefund } = props

  const columns: DataTableColumn<ReturnCase>[] = [
    {
      id: 'case',
      header: R.columns.caseNo,
      cell: (item) => (
        <div className={shared.cell}>
          <span className={shared.code}>{item.caseNumber}</span>
          <span className={shared.muted}>{R.types[item.type]}</span>
        </div>
      ),
    },
    { id: 'order', header: R.columns.order, cell: (item) => item.orderNumber },
    { id: 'customer', header: R.columns.customer, cell: (item) => item.customerName },
    {
      id: 'item',
      header: R.columns.item,
      cell: (item) => (
        <div className={shared.cell}>
          <span>{item.itemName}</span>
          <span className={shared.muted}>{R.units(item.itemCount)}</span>
        </div>
      ),
    },
    { id: 'reason', header: R.columns.reason, cell: (item) => <span className={shared.muted}>{R.reasons[item.reason]}</span> },
    {
      id: 'status',
      header: R.columns.status,
      cell: (item) => <Badge tone={STATUS_TONE[item.status]} dot>{R.status[item.status]}</Badge>,
    },
    {
      id: 'refund',
      header: R.columns.refund,
      align: 'end',
      cell: (item) => (
        <div className={shared.cell}>
          <span className={shared.amount}>{item.refundAmount > 0 ? formatCurrencyINR(item.refundAmount) : '—'}</span>
          <Badge tone={REFUND_TONE[item.refundStatus]}>{R.refund[item.refundStatus]}</Badge>
        </div>
      ),
    },
    { id: 'requested', header: R.columns.requested, cell: (item) => <span className={shared.muted}>{formatDateShort(item.requestedAt)}</span> },
    {
      id: 'actions',
      header: R.columns.actions,
      align: 'end',
      width: '230px',
      cell: (item) => (
        <div className={shared.actions}>
          {item.status === 'requested' && (
            <>
              <Button variant="ghost" size="sm" aria-label={R.approve(item.caseNumber)} leftIcon={<Check size={14} aria-hidden="true" />} disabled={busy} onClick={() => onApprove(item)}>
                {R.actions.approve}
              </Button>
              <Button variant="ghost" size="sm" aria-label={R.reject(item.caseNumber)} leftIcon={<X size={14} aria-hidden="true" />} disabled={busy} onClick={() => onReject(item)}>
                {R.actions.reject}
              </Button>
            </>
          )}
          {item.status === 'approved' && item.type !== 'return' && (
            <Button variant="ghost" size="sm" aria-label={R.complete(item.caseNumber)} disabled={busy} onClick={() => onComplete(item)}>
              {R.actions.complete}
            </Button>
          )}
          {item.refundStatus === 'pending' && (
            <Button variant="outline" size="sm" aria-label={R.refundProcessed(item.caseNumber)} disabled={busy} onClick={() => onRefund(item)}>
              {R.actions.refundProcessed}
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <DataTable<ReturnCase>
      caption={refundsTab ? R.tabs.refunds : R.title}
      columns={columns}
      rows={rows}
      getRowId={(item) => item.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={filtersActive ? R.empty.filteredTitle : refundsTab ? R.empty.refundsTitle : R.empty.allTitle}
      emptyDescription={filtersActive ? R.empty.filteredDescription : refundsTab ? R.empty.refundsDescription : R.empty.allDescription}
    />
  )
}
