import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import { PaymentStatusBadge, ReturnStatusBadge } from '@/features/orders/components/OrderBadges'
import shared from '@/features/orders/components/OrderShared.module.scss'
import type { Address, Order, OrderPayment, ReturnRequest } from '@/features/orders/types'
import { formatDateShort } from '@/lib/formatters'

const D = STRINGS.orders.detail

export function CustomerCard({ order }: { order: Order }) {
  const navigate = useNavigate()
  return (
    <section className={shared.card} aria-labelledby="order-customer-title">
      <h2 id="order-customer-title" className={shared.cardTitle}>
        {D.sections.customer}
      </h2>
      <div className={shared.cellStack}>
        <span className={shared.primaryText}>{order.customerName}</span>
        <span className={shared.secondaryText}>{order.customerEmail}</span>
        <span className={shared.secondaryText}>{order.customerPhone}</span>
      </div>
      <Button variant="outline" size="sm" onClick={() => navigate(`${ROUTES.customers}/${order.customerId}`)}>
        {D.actions.viewCustomer}
      </Button>
    </section>
  )
}

export function ShippingCard({ address }: { address: Address }) {
  return (
    <section className={shared.card} aria-labelledby="order-shipping-title">
      <h2 id="order-shipping-title" className={shared.cardTitle}>
        {D.sections.shipping}
      </h2>
      <div className={shared.cellStack}>
        <span className={shared.primaryText}>{address.name}</span>
        <span>{address.line1}</span>
        {address.line2 && <span>{address.line2}</span>}
        <span>
          {address.city}, {address.state} {address.postcode}
        </span>
        <span className={shared.secondaryText}>{address.phone}</span>
      </div>
    </section>
  )
}

export function PaymentCard({ payment }: { payment: OrderPayment }) {
  const P = D.payment
  return (
    <section className={shared.card} aria-labelledby="order-payment-title">
      <h2 id="order-payment-title" className={shared.cardTitle}>
        {D.sections.payment}
      </h2>
      <dl className={shared.definitions}>
        <dt>{P.method}</dt>
        <dd>{STRINGS.orders.paymentMethods[payment.method]}</dd>
        <dt>{P.status}</dt>
        <dd>
          <PaymentStatusBadge status={payment.status} />
        </dd>
        <dt>{P.reference}</dt>
        <dd className={shared.numeric}>{payment.reference}</dd>
        <dt>{P.paidOn}</dt>
        <dd>{payment.paidAt ? formatDateShort(payment.paidAt) : P.notPaid}</dd>
      </dl>
    </section>
  )
}

export function ReturnsPanel({ returns, onDecide }: { returns: ReturnRequest[]; onDecide: (returnId: string) => void }) {
  const R = D.returns
  const columns: DataTableColumn<ReturnRequest>[] = [
    { id: 'reason', header: R.reason, cell: (row) => STRINGS.orders.returnReasons[row.reason] },
    { id: 'requested', header: R.requested, cell: (row) => <span className={shared.numeric}>{formatDateShort(row.requestedAt)}</span> },
    { id: 'status', header: STRINGS.orders.columns.status, cell: (row) => <ReturnStatusBadge status={row.status} /> },
    {
      id: 'actions',
      header: STRINGS.orders.columns.actions,
      align: 'end',
      cell: (row) =>
        row.status === 'requested' ? (
          <Button size="sm" variant="outline" onClick={() => onDecide(row.id)}>
            {STRINGS.orders.drawers.resolveReturn.title}
          </Button>
        ) : null,
    },
  ]
  return (
    <DataTable
      caption={D.sections.returns}
      columns={columns}
      rows={returns}
      getRowId={(row) => row.id}
      emptyTitle={R.empty}
      embedded
    />
  )
}
