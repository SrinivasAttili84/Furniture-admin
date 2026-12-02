import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import type { StockLevelRow } from '@/features/inventory/types'
import { formatNumber } from '@/lib/formatters'
import { StockStatusBadge } from './StockStatusBadge'
import shared from './InventoryShared.module.scss'

const S = STRINGS.inventory.stock
const D = STRINGS.inventory.damaged

interface StockLevelTableProps {
  rows: StockLevelRow[]
  mode: 'stock' | 'damaged'
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  filtersActive: boolean
  onAdjust: (row: StockLevelRow) => void
  onTransfer: (row: StockLevelRow) => void
  onDamage: (row: StockLevelRow) => void
  onWriteOff: (row: StockLevelRow) => void
}

const productCell = (row: StockLevelRow) => (
  <div className={shared.cellStack}>
    <span className={shared.primaryText}>{row.productName}</span>
    <span className={shared.secondaryText}>{row.sku}</span>
  </div>
)

const warehouseCell = (row: StockLevelRow) => (
  <div className={shared.cellStack}>
    <span>{row.warehouseName}</span>
    <span className={shared.secondaryText}>{row.warehouseCode}</span>
  </div>
)

export function StockLevelTable({
  rows,
  mode,
  isLoading,
  errorMessage,
  onRetry,
  filtersActive,
  onAdjust,
  onTransfer,
  onDamage,
  onWriteOff,
}: StockLevelTableProps) {
  if (mode === 'damaged') {
    const damagedColumns: DataTableColumn<StockLevelRow>[] = [
      { id: 'product', header: D.columns.product, cell: productCell },
      { id: 'warehouse', header: D.columns.warehouse, cell: warehouseCell },
      {
        id: 'damaged',
        header: D.columns.damaged,
        align: 'end',
        cell: (row) => <span className={shared.numeric}>{formatNumber(row.damaged)}</span>,
      },
      {
        id: 'actions',
        header: D.columns.actions,
        align: 'end',
        cell: (row) => (
          <Button size="sm" variant="outline" onClick={() => onWriteOff(row)}>
            {D.writeOff}
          </Button>
        ),
      },
    ]
    return (
      <DataTable
        caption={D.description}
        columns={damagedColumns}
        rows={rows}
        getRowId={(row) => row.key}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={onRetry}
        emptyTitle={D.empty.title}
        emptyDescription={D.empty.description}
        embedded
      />
    )
  }

  const columns: DataTableColumn<StockLevelRow>[] = [
    { id: 'product', header: S.columns.product, cell: productCell },
    { id: 'category', header: S.columns.category, cell: (row) => row.category },
    { id: 'warehouse', header: S.columns.warehouse, cell: warehouseCell },
    { id: 'total', header: S.columns.total, align: 'end', cell: (row) => <span className={shared.numeric}>{formatNumber(row.onHand)}</span> },
    { id: 'reserved', header: S.columns.reserved, align: 'end', cell: (row) => <span className={shared.numeric}>{formatNumber(row.reserved)}</span> },
    { id: 'available', header: S.columns.available, align: 'end', cell: (row) => <span className={shared.numeric}>{formatNumber(row.available)}</span> },
    { id: 'damaged', header: S.columns.damaged, align: 'end', cell: (row) => <span className={shared.numeric}>{formatNumber(row.damaged)}</span> },
    { id: 'reorder', header: S.columns.reorderPoint, align: 'end', cell: (row) => <span className={shared.numeric}>{formatNumber(row.reorderPoint)}</span> },
    {
      id: 'status',
      header: S.columns.status,
      cell: (row) => (
        <div className={shared.cellStack}>
          <StockStatusBadge status={row.status} />
          {row.status === 'low' && <span className={shared.alertText}>{S.belowReorder(row.available, row.reorderPoint)}</span>}
        </div>
      ),
    },
    {
      id: 'actions',
      header: S.columns.actions,
      align: 'end',
      cell: (row) => (
        <div className={shared.rowActions}>
          <Button size="sm" variant="outline" onClick={() => onAdjust(row)}>
            {S.actions.adjust}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onTransfer(row)}>
            {S.actions.transfer}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onDamage(row)}>
            {S.actions.damage}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <DataTable
      caption={S.search.label}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.key}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={filtersActive ? S.empty.filteredTitle : S.empty.allTitle}
      emptyDescription={filtersActive ? S.empty.filteredDescription : S.empty.allDescription}
      embedded
    />
  )
}
