import { Button } from '@/components/ui/button/Button'
import { STRINGS } from '@/constants/strings'
import shared from '@/features/orders/components/OrderShared.module.scss'
import type { Order } from '@/features/orders/types'
import { lineBreakdown, orderTotals } from '@/features/orders/utils/orderMath'
import { formatCurrencyINR, formatDateLong } from '@/lib/formatters'

const I = STRINGS.orders.detail.invoice
const money = (value: number) => formatCurrencyINR(value)

export function InvoicePreview({ order }: { order: Order }) {
  const totals = orderTotals(order)
  const address = order.shippingAddress

  return (
    <article className={shared.invoice} aria-label={I.title}>
      <header className={shared.invoiceHeader}>
        <div className={shared.cellStack}>
          <h3 className={shared.cardTitle}>{I.title}</h3>
          <p className={shared.muted}>{order.invoiceNumber ? `${I.number}: ${order.invoiceNumber}` : I.draft}</p>
        </div>
        <div className={shared.cellStack}>
          <p className={shared.primaryText}>{I.sellerName}</p>
          <p className={shared.muted}>{I.sellerAddress}</p>
          <p className={shared.muted}>{I.sellerGstin}</p>
        </div>
      </header>

      <div className={shared.invoiceGrid}>
        <div className={shared.cellStack}>
          <p className={shared.primaryText}>{I.billTo}</p>
          <p>{order.customerName}</p>
          <p className={shared.muted}>
            {address.line1}
            {address.line2 ? `, ${address.line2}` : ''}, {address.city}, {address.state} {address.postcode}
          </p>
          <p className={shared.muted}>{order.customerPhone}</p>
        </div>
        <div className={shared.cellStack}>
          <p className={shared.primaryText}>{I.date}</p>
          <p>{formatDateLong(order.placedAt)}</p>
          <p className={shared.muted}>{order.orderNumber}</p>
        </div>
      </div>

      <div className={shared.invoiceTableWrap}>
        <table className={shared.invoiceTable}>
          <thead>
            <tr>
              <th scope="col">{STRINGS.orders.detail.lines.product}</th>
              <th scope="col">{I.hsn}</th>
              <th scope="col" className={shared.numeric}>{STRINGS.orders.detail.lines.quantity}</th>
              <th scope="col" className={shared.right}>{STRINGS.orders.detail.totals.taxable}</th>
              <th scope="col" className={shared.right}>{STRINGS.orders.detail.lines.gst}</th>
              <th scope="col" className={shared.right}>{STRINGS.orders.detail.lines.amount}</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((line) => {
              const breakdown = lineBreakdown(line)
              return (
                <tr key={line.id}>
                  <td>{line.name}</td>
                  <td>{line.hsn}</td>
                  <td className={shared.numeric}>{line.quantity}</td>
                  <td className={shared.right}>{money(breakdown.taxable)}</td>
                  <td className={shared.right}>
                    {line.gstRate}% · {money(breakdown.gst)}
                  </td>
                  <td className={shared.right}>{money(breakdown.net)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <dl className={`${shared.definitions} ${shared.invoiceTotals}`}>
        <dt>{STRINGS.orders.detail.totals.taxable}</dt>
        <dd>{money(totals.taxable)}</dd>
        {totals.intraState ? (
          <>
            <dt>{STRINGS.orders.detail.totals.cgst}</dt>
            <dd>{money(totals.cgst)}</dd>
            <dt>{STRINGS.orders.detail.totals.sgst}</dt>
            <dd>{money(totals.sgst)}</dd>
          </>
        ) : (
          <>
            <dt>{STRINGS.orders.detail.totals.igst}</dt>
            <dd>{money(totals.igst)}</dd>
          </>
        )}
        <dt>{STRINGS.orders.detail.totals.shipping}</dt>
        <dd>{totals.shipping === 0 ? '—' : money(totals.shipping)}</dd>
        <dt className={shared.primaryText}>{STRINGS.orders.detail.totals.grandTotal}</dt>
        <dd className={shared.definitionsStrong}>{money(totals.grandTotal)}</dd>
      </dl>

      <div className={shared.footer}>
        <Button variant="outline" onClick={() => window.print()}>
          {I.print}
        </Button>
      </div>
    </article>
  )
}
