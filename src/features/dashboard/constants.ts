import type { BadgeTone } from '@/components/ui/badge/Badge'
import type { OrderStatus } from '@/features/dashboard/types'

export const ORDER_STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  pending: 'pending',
  processing: 'warning',
  shipped: 'info',
  delivered: 'success',
  returned: 'danger',
}
