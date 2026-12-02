import { STRINGS } from '@/constants/strings'
import shared from '@/features/orders/components/OrderShared.module.scss'
import type { TimelineEvent } from '@/features/orders/types'
import { formatDateLong } from '@/lib/formatters'

export function OrderTimeline({ events }: { events: TimelineEvent[] }) {
  if (events.length === 0) return <p className={shared.muted}>{STRINGS.orders.detail.timeline.empty}</p>
  const newestFirst = [...events].sort((a, b) => b.at.localeCompare(a.at))
  return (
    <ol className={shared.timeline}>
      {newestFirst.map((event) => (
        <li key={event.id} className={shared.timelineItem}>
          <p className={shared.timelineTitle}>{event.title}</p>
          <p className={shared.timelineMeta}>
            {formatDateLong(event.at)}
            {event.detail ? ` · ${event.detail}` : ''}
          </p>
        </li>
      ))}
    </ol>
  )
}
