import { Badge, type BadgeTone } from '@/components/ui/badge/Badge'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import type { PurchaseOrder, PurchaseOrderStatus } from '@/features/inventory/types'
import { orderValue } from '@/features/inventory/utils/stock'
import { formatCurrencyINR, formatDateShort } from '@/lib/formatters'
import shared from './InventoryShared.module.scss'

const P = STRINGS.inventory.purchaseOrders

const TONE: Record<PurchaseOrderStatus, BadgeTone> = {
  draft: 'neutral',
  sent: 'info',
  partially_received: 'warning',
  received: 'success',
  cancelled: 'danger',
}

interface PurchaseOrderTableProps {
  rows: PurchaseOrder[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  onSend: (order: PurchaseOrder) => void
  onReceive: (order: PurchaseOrder) => void
  onCancel: (order: PurchaseOrder) => void
  busy: boolean
}

export function PurchaseOrderTable({ rows, isLoading, errorMessage, onRetry, onSend, onReceive, onCancel, busy }: PurchaseOrderTableProps) {
  const columns: DataTableColumn<PurchaseOrder>[] = [
    { id: 'number', header: P.columns.number, cell: (row) => <span className={shared.primaryText}>{row.poNumber}</span> },
    { id: 'supplier', header: P.columns.supplier, cell: (row) => row.supplierName },
    { id: 'warehouse', header: P.columns.warehouse, cell: (row) => row.warehouseName },
    { id: 'status', header: P.columns.status, cell: (row) => <Badge tone={TONE[row.status]} dot>{P.statuses[row.status]}</Badge> },
    { id: 'ordered', header: P.columns.orderDate, cell: (row) => <span className={shared.numeric}>{formatDateShort(row.orderDate)}</span> },
    {
      id: 'expected',
      header: P.columns.expected,
      cell: (row) => <span className={shared.numeric}>{row.expectedDate ? formatDateShort(row.expectedDate) : '—'}</span>,
    },
    {
      id: 'progress',
      header: P.columns.progress,
      cell: (row) => {
        const ordered = row.lines.reduce((sum, line) => sum + line.quantityOrdered, 0)
        const received = row.lines.reduce((sum, line) => sum + line.quantityReceived, 0)
        return <span className={shared.numeric}>{P.progressLabel(received, ordered)}</span>
      },
    },
    { id: 'value', header: P.columns.value, align: 'end', cell: (row) => <span className={shared.numeric}>{formatCurrencyINR(orderValue(row.lines))}</span> },
    {
      id: 'actions',
      header: P.columns.actions,
      align: 'end',
      cell: (row) => {
        const canSend = row.status === 'draft'
        const canReceive = row.status === 'sent' || row.status === 'partially_received'
        const canCancel = row.status === 'draft' || row.status === 'sent'
        return (
          <div className={shared.rowActions}>
            {canSend && (
              <Button size="sm" variant="outline" onClick={() => onSend(row)} disabled={busy}>
                {P.send}
              </Button>
            )}
            {canReceive && (
              <Button size="sm" variant="outline" onClick={() => onReceive(row)} disabled={busy}>
                {P.receive}
              </Button>
            )}
            {canCancel && (
              <Button size="sm" variant="ghost" onClick={() => onCancel(row)} disabled={busy}>
                {P.cancel}
              </Button>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <DataTable
      caption={P.columns.number}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={P.empty.title}
      emptyDescription={P.empty.description}
      embedded
    />
  )
}
