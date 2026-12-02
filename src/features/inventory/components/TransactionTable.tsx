import { Badge, type BadgeTone } from '@/components/ui/badge/Badge'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import type { InventoryTransaction, TransactionType } from '@/features/inventory/types'
import { formatDateShort, formatNumber } from '@/lib/formatters'
import shared from './InventoryShared.module.scss'

const T = STRINGS.inventory.transactions

const TONE: Record<TransactionType, BadgeTone> = {
  purchase_receipt: 'success',
  sale: 'info',
  adjustment_increase: 'success',
  adjustment_decrease: 'warning',
  transfer_out: 'neutral',
  transfer_in: 'neutral',
  damage: 'danger',
  damage_write_off: 'danger',
}

const signed = (value: number) => (value > 0 ? `+${formatNumber(value)}` : formatNumber(value))

interface TransactionTableProps {
  rows: InventoryTransaction[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  filtersActive: boolean
}

// Ledger view: sellable-stock movements only. Damage and write-off rows are shown for the audit trail.
export function TransactionTable({ rows, isLoading, errorMessage, onRetry, filtersActive }: TransactionTableProps) {
  const columns: DataTableColumn<InventoryTransaction>[] = [
    { id: 'date', header: T.columns.date, cell: (row) => <span className={shared.numeric}>{formatDateShort(row.occurredAt)}</span> },
    { id: 'type', header: T.columns.type, cell: (row) => <Badge tone={TONE[row.type]}>{T.types[row.type]}</Badge> },
    {
      id: 'product',
      header: T.columns.product,
      cell: (row) => (
        <div className={shared.cellStack}>
          <span className={shared.primaryText}>{row.productName}</span>
          <span className={shared.secondaryText}>{row.sku}</span>
        </div>
      ),
    },
    { id: 'warehouse', header: T.columns.warehouse, cell: (row) => row.warehouseName },
    {
      id: 'change',
      header: T.columns.change,
      align: 'end',
      cell: (row) => <span className={shared.numeric}>{signed(row.quantityChange)}</span>,
    },
    { id: 'reference', header: T.columns.reference, cell: (row) => <span className={shared.numeric}>{row.reference}</span> },
    { id: 'note', header: T.columns.note, cell: (row) => <span className={shared.secondaryText}>{row.note}</span> },
  ]

  return (
    <DataTable
      caption={T.search.label}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={T.empty.title}
      emptyDescription={filtersActive ? T.empty.description : undefined}
      embedded
    />
  )
}
