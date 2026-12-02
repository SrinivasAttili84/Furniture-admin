import { STRINGS } from '@/constants/strings'
import shared from '@/features/orders/components/OrderShared.module.scss'
import type { Order } from '@/features/orders/types'
import { orderTotals } from '@/features/orders/utils/orderMath'
import { formatCurrencyINR } from '@/lib/formatters'

const T = STRINGS.orders.detail.totals
const P = STRINGS.orders.detail.payment

export function OrderTotalsCard({ order }: { order: Order }) {
  const totals = orderTotals(order)
  const money = (value: number) => formatCurrencyINR(value)
  return (
    <section className={shared.card} aria-labelledby="order-totals-title">
      <h2 id="order-totals-title" className={shared.cardTitle}>
        {STRINGS.orders.detail.sections.totals}
      </h2>
      <dl className={shared.definitions}>
        <dt>{T.subtotal}</dt>
        <dd>{money(totals.itemsGross)}</dd>
        <dt>{T.discount}</dt>
        <dd>{totals.discount > 0 ? `− ${money(totals.discount)}` : '—'}</dd>
        <dt>{order.couponCode ? T.coupon(order.couponCode) : T.noCoupon}</dt>
        <dd>{order.couponCode ? `(${money(totals.couponAmount)} included above)` : '—'}</dd>
        <dt>{T.shipping}</dt>
        <dd>{totals.shipping === 0 ? '—' : money(totals.shipping)}</dd>
        <dt className={shared.primaryText}>{T.grandTotal}</dt>
        <dd className={shared.definitionsStrong}>{money(totals.grandTotal)}</dd>
      </dl>
      <dl className={shared.definitions}>
        <dt>{T.taxable}</dt>
        <dd>{money(totals.taxable)}</dd>
        {totals.intraState ? (
          <>
            <dt>{T.cgst}</dt>
            <dd>{money(totals.cgst)}</dd>
            <dt>{T.sgst}</dt>
            <dd>{money(totals.sgst)}</dd>
          </>
        ) : (
          <>
            <dt>{T.igst}</dt>
            <dd>{money(totals.igst)}</dd>
          </>
        )}
        <dt>{T.gstTotal}</dt>
        <dd>{money(totals.gstTotal)}</dd>
      </dl>
      <p className={shared.muted}>{totals.intraState ? T.intraState : T.interState}</p>
      <dl className={shared.definitions}>
        <dt>{P.method}</dt>
        <dd>{STRINGS.orders.paymentMethods[order.payment.method]}</dd>
        <dt>{T.paid}</dt>
        <dd>{money(order.payment.amountPaid)}</dd>
        {order.payment.refundedAmount > 0 && (
          <>
            <dt>{T.refunded}</dt>
            <dd>{money(order.payment.refundedAmount)}</dd>
          </>
        )}
      </dl>
    </section>
  )
}
