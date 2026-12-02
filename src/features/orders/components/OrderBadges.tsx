import { Badge, type BadgeTone } from '@/components/ui/badge/Badge'
import { STRINGS } from '@/constants/strings'
import type { OrderStatus, PaymentStatus, ReturnStatus } from '@/features/orders/types'

const STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  pending: 'pending',
  confirmed: 'info',
  processing: 'info',
  packed: 'primary',
  shipped: 'primary',
  delivered: 'success',
  cancelled: 'danger',
  returned: 'warning',
}

const PAYMENT_TONE: Record<PaymentStatus, BadgeTone> = { paid: 'success', pending: 'warning', refunded: 'neutral' }
const RETURN_TONE: Record<ReturnStatus, BadgeTone> = { requested: 'warning', approved: 'success', rejected: 'danger' }

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge tone={STATUS_TONE[status]} dot>
      {STRINGS.orders.statuses[status]}
    </Badge>
  )
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={PAYMENT_TONE[status]}>{STRINGS.orders.paymentStatuses[status]}</Badge>
}

export function ReturnStatusBadge({ status }: { status: ReturnStatus }) {
  return <Badge tone={RETURN_TONE[status]}>{STRINGS.orders.returnStatuses[status]}</Badge>
}
