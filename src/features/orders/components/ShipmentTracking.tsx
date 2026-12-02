import { STRINGS } from '@/constants/strings'
import shared from '@/features/orders/components/OrderShared.module.scss'
import type { Shipment } from '@/features/orders/types'
import { formatDateLong, formatDateShort } from '@/lib/formatters'

const S = STRINGS.orders.detail.shipment

export function ShipmentTracking({ shipments }: { shipments: Shipment[] }) {
  if (shipments.length === 0) return <p className={shared.muted}>{S.empty}</p>
  return (
    <div className={shared.card}>
      {shipments.map((shipment) => (
        <section key={shipment.id} aria-label={`${S.carrier} ${shipment.carrier}`}>
          <dl className={shared.definitions}>
            <dt>{S.carrier}</dt>
            <dd>{shipment.carrier}</dd>
            <dt>{S.awb}</dt>
            <dd className={shared.numeric}>{shipment.awb}</dd>
            <dt>{S.shippedOn}</dt>
            <dd>{formatDateShort(shipment.shippedAt)}</dd>
            <dt>{S.eta}</dt>
            <dd>{formatDateShort(shipment.estimatedDelivery)}</dd>
            <dt>{STRINGS.orders.columns.status}</dt>
            <dd>{S.statuses[shipment.status]}</dd>
          </dl>
          <ol className={shared.timeline}>
            {[...shipment.events].reverse().map((event) => (
              <li key={`${event.at}-${event.description}`} className={shared.timelineItem}>
                <p className={shared.timelineTitle}>{event.description}</p>
                <p className={shared.timelineMeta}>
                  {event.location} · {formatDateLong(event.at)}
                </p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
