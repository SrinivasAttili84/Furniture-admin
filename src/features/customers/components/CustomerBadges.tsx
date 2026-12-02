import { Badge, type BadgeTone } from '@/components/ui/badge/Badge'
import { STRINGS } from '@/constants/strings'
import type { AccountStatus, Segment, TicketStatus } from '@/features/customers/types'

const SEGMENT_TONE: Record<Segment, BadgeTone> = { vip: 'primary', loyal: 'success', new: 'info', at_risk: 'warning', dormant: 'neutral' }
const ACCOUNT_TONE: Record<AccountStatus, BadgeTone> = { active: 'success', suspended: 'warning', closed: 'danger' }
const TICKET_TONE: Record<TicketStatus, BadgeTone> = { open: 'info', pending: 'warning', resolved: 'success' }

export function SegmentBadge({ segment }: { segment: Segment }) {
  return <Badge tone={SEGMENT_TONE[segment]}>{STRINGS.customers.segments[segment]}</Badge>
}

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return (
    <Badge tone={ACCOUNT_TONE[status]} dot>
      {STRINGS.customers.status[status]}
    </Badge>
  )
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return <Badge tone={TICKET_TONE[status]}>{STRINGS.customers.tickets.statuses[status]}</Badge>
}
