import { Button } from '@/components/ui/button/Button'
import { Badge } from '@/components/ui/badge/Badge'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import shared from '@/features/customers/components/CustomerShared.module.scss'
import type { Address } from '@/features/orders/types'

const A = STRINGS.customers.address

interface AddressBookProps {
  addresses: Address[]
  busy: boolean
  onAdd: () => void
  onEdit: (address: Address) => void
  onRemove: (address: Address) => void
  onSetDefault: (address: Address) => void
}

export function AddressBook({ addresses, busy, onAdd, onEdit, onRemove, onSetDefault }: AddressBookProps) {
  const columns: DataTableColumn<Address>[] = [
    {
      id: 'label',
      header: STRINGS.customers.addressForm.fields.label,
      cell: (row) => (
        <div className={shared.cellStack}>
          <span className={shared.primaryText}>
            {row.label} {row.isDefault && <Badge tone="primary">{A.default}</Badge>}
          </span>
          <span className={shared.secondaryText}>{row.name}</span>
        </div>
      ),
    },
    {
      id: 'lines',
      header: STRINGS.customers.addressForm.fields.line1,
      cell: (row) => (
        <span className={shared.secondaryText}>
          {row.line1}
          {row.line2 ? `, ${row.line2}` : ''}, {row.city}, {row.state} {row.postcode}
        </span>
      ),
    },
    {
      id: 'actions',
      header: STRINGS.orders.columns.actions,
      align: 'end',
      cell: (row) => (
        <div className={shared.rowActions}>
          <Button size="sm" variant="ghost" onClick={() => onEdit(row)} disabled={busy} aria-label={A.edit(row.label)}>
            {STRINGS.common.edit}
          </Button>
          {!row.isDefault && (
            <Button size="sm" variant="ghost" onClick={() => onSetDefault(row)} disabled={busy}>
              {A.setDefault}
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => onRemove(row)} disabled={busy || addresses.length <= 1} aria-label={A.remove(row.label)}>
            {STRINGS.common.delete}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className={shared.card}>
      <div className={shared.rowActions}>
        <Button size="sm" variant="outline" onClick={onAdd}>
          {A.add}
        </Button>
      </div>
      <DataTable caption={STRINGS.customers.profile.sections.addresses} columns={columns} rows={addresses} getRowId={(row) => row.id} emptyTitle={A.empty.title} emptyDescription={A.empty.description} embedded />
    </div>
  )
}
