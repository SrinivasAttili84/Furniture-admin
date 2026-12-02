import { Button } from '@/components/ui/button/Button'
import { Badge } from '@/components/ui/badge/Badge'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import type { WarehouseUsage } from '@/features/inventory/hooks/useInventoryViewModel'
import { formatNumber } from '@/lib/formatters'
import shared from './InventoryShared.module.scss'
import styles from './WarehouseTable.module.scss'

const W = STRINGS.inventory.warehouses

interface WarehouseTableProps {
  rows: WarehouseUsage[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  onEdit: (warehouse: WarehouseUsage['warehouse']) => void
}

export function WarehouseTable({ rows, isLoading, errorMessage, onRetry, onEdit }: WarehouseTableProps) {
  const columns: DataTableColumn<WarehouseUsage>[] = [
    {
      id: 'code',
      header: W.columns.code,
      cell: (row) => <span className={shared.primaryText}>{row.warehouse.code}</span>,
    },
    {
      id: 'name',
      header: W.columns.name,
      cell: (row) => (
        <span>{row.warehouse.name}</span>
      ),
    },
    { id: 'location', header: W.columns.location, cell: (row) => `${row.warehouse.city}, ${row.warehouse.state}` },
    { id: 'type', header: W.columns.type, cell: (row) => W.types[row.warehouse.type] },
    { id: 'manager', header: W.columns.manager, cell: (row) => row.warehouse.managerName },
    {
      id: 'capacity',
      header: W.columns.capacity,
      align: 'end',
      cell: (row) => <span className={shared.numeric}>{W.units(row.warehouse.capacityUnits)}</span>,
    },
    {
      id: 'utilisation',
      header: W.columns.utilisation,
      cell: (row) => (
        <div className={styles.utilisation}>
          <progress className={styles.meter} value={row.percent} max={100} aria-label={W.utilisation(row.percent)} />
          <span className={shared.secondaryText}>{W.utilisation(row.percent)}</span>
          <span className={shared.secondaryText}>{formatNumber(row.used)}</span>
        </div>
      ),
    },
    {
      id: 'status',
      header: W.columns.status,
      cell: (row) => <Badge tone={row.warehouse.isActive ? 'success' : 'neutral'} dot>{row.warehouse.isActive ? W.active : W.inactive}</Badge>,
    },
    {
      id: 'actions',
      header: W.columns.actions,
      align: 'end',
      cell: (row) => (
        <Button size="sm" variant="outline" onClick={() => onEdit(row.warehouse)} aria-label={W.edit(row.warehouse.name)}>
          {STRINGS.common.edit}
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      caption={W.columns.name}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.warehouse.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={W.add}
      embedded
    />
  )
}
