import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import { TicketStatusBadge } from '@/features/customers/components/CustomerBadges'
import shared from '@/features/customers/components/CustomerShared.module.scss'
import type { SupportTicket } from '@/features/customers/types'
import { formatDateShort } from '@/lib/formatters'

const T = STRINGS.customers.tickets

interface SupportHistoryProps {
  tickets: SupportTicket[]
  busy: boolean
  onAdd: () => void
  onSetStatus: (ticket: SupportTicket, status: SupportTicket['status']) => void
}

export function SupportHistory({ tickets, busy, onAdd, onSetStatus }: SupportHistoryProps) {
  const columns: DataTableColumn<SupportTicket>[] = [
    {
      id: 'subject',
      header: T.columns.subject,
      cell: (row) => (
        <div className={shared.cellStack}>
          <span className={shared.primaryText}>{row.subject}</span>
          <span className={shared.secondaryText}>{row.summary}</span>
        </div>
      ),
    },
    { id: 'channel', header: T.columns.channel, cell: (row) => T.channels[row.channel] },
    { id: 'opened', header: T.columns.opened, cell: (row) => <span className={shared.numeric}>{formatDateShort(row.openedAt)}</span> },
    { id: 'order', header: T.columns.order, cell: (row) => row.relatedOrderNumber ?? '—' },
    { id: 'status', header: T.columns.status, cell: (row) => <TicketStatusBadge status={row.status} /> },
    {
      id: 'actions',
      header: T.columns.actions,
      align: 'end',
      cell: (row) =>
        row.status === 'resolved' ? (
          <Button size="sm" variant="ghost" onClick={() => onSetStatus(row, 'open')} disabled={busy}>
            {T.reopen}
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => onSetStatus(row, 'resolved')} disabled={busy}>
            {T.resolve}
          </Button>
        ),
    },
  ]

  return (
    <div className={shared.card}>
      <div className={shared.rowActions}>
        <Button size="sm" variant="outline" onClick={onAdd}>
          {T.add}
        </Button>
      </div>
      <DataTable caption={STRINGS.customers.profile.sections.support} columns={columns} rows={tickets} getRowId={(row) => row.id} emptyTitle={T.empty.title} emptyDescription={T.empty.description} embedded />
    </div>
  )
}
