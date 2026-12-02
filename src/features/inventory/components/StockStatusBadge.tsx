import { Badge, type BadgeTone } from '@/components/ui/badge/Badge'
import { STRINGS } from '@/constants/strings'
import type { StockStatus } from '@/features/inventory/types'

const TONE: Record<StockStatus, BadgeTone> = { in: 'success', low: 'warning', out: 'danger' }

export function StockStatusBadge({ status }: { status: StockStatus }) {
  return (
    <Badge tone={TONE[status]} dot>
      {STRINGS.inventory.status[status]}
    </Badge>
  )
}
