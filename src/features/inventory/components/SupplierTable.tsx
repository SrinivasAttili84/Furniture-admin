import { Badge } from '@/components/ui/badge/Badge'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import type { Supplier } from '@/features/inventory/types'
import shared from './InventoryShared.module.scss'

const S = STRINGS.inventory.suppliers

interface SupplierTableProps {
  rows: Supplier[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  onEdit: (supplier: Supplier) => void
  onDelete: (supplier: Supplier) => void
  busy: boolean
}

export function SupplierTable({ rows, isLoading, errorMessage, onRetry, onEdit, onDelete, busy }: SupplierTableProps) {
  const columns: DataTableColumn<Supplier>[] = [
    {
      id: 'name',
      header: S.columns.name,
      cell: (row) => (
        <div className={shared.cellStack}>
          <span className={shared.primaryText}>{row.name}</span>
          <span className={shared.secondaryText}>{row.paymentTerms}</span>
        </div>
      ),
    },
    {
      id: 'contact',
      header: S.columns.contact,
      cell: (row) => (
        <div className={shared.cellStack}>
          <span>{row.contactName}</span>
          <span className={shared.secondaryText}>{row.email}</span>
        </div>
      ),
    },
    { id: 'phone', header: S.columns.phone, cell: (row) => <span className={shared.numeric}>{row.phone}</span> },
    { id: 'city', header: S.columns.city, cell: (row) => `${row.city}, ${row.state}` },
    { id: 'gstin', header: S.columns.gstin, cell: (row) => <span className={shared.numeric}>{row.gstin || '—'}</span> },
    { id: 'lead', header: S.columns.leadTime, align: 'end', cell: (row) => S.leadTime(row.leadTimeDays) },
    {
      id: 'status',
      header: S.columns.status,
      cell: (row) => <Badge tone={row.isActive ? 'success' : 'neutral'} dot>{row.isActive ? STRINGS.inventory.warehouses.active : STRINGS.inventory.warehouses.inactive}</Badge>,
    },
    {
      id: 'actions',
      header: S.columns.actions,
      align: 'end',
      cell: (row) => (
        <div className={shared.rowActions}>
          <Button size="sm" variant="outline" onClick={() => onEdit(row)} aria-label={S.edit(row.name)}>
            {STRINGS.common.edit}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onDelete(row)} disabled={busy} aria-label={S.remove(row.name)}>
            {STRINGS.common.delete}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <DataTable
      caption={S.columns.name}
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={S.empty.title}
      emptyDescription={S.empty.description}
      embedded
    />
  )
}
