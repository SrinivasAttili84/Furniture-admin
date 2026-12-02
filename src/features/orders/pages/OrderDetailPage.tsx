import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { Button } from '@/components/ui/button/Button'
import { ErrorState } from '@/components/ui/feedback/ErrorState'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import { OrderActionDrawer } from '@/features/orders/components/OrderActionDrawer'
import { OrderStatusBadge } from '@/features/orders/components/OrderBadges'
import { OrderLinesTable } from '@/features/orders/components/OrderLinesTable'
import { CustomerCard, PaymentCard, ReturnsPanel, ShippingCard } from '@/features/orders/components/OrderInfoCards'
import { InvoicePreview } from '@/features/orders/components/InvoicePreview'
import { OrderTimeline } from '@/features/orders/components/OrderTimeline'
import { OrderTotalsCard } from '@/features/orders/components/OrderTotals'
import { ShipmentTracking } from '@/features/orders/components/ShipmentTracking'
import { useOrderDetailViewModel } from '@/features/orders/hooks/useOrderDetailViewModel'
import { formatDateLong } from '@/lib/formatters'
import shared from '@/features/orders/components/OrderShared.module.scss'
import styles from './OrderDetailPage.module.scss'

const D = STRINGS.orders.detail

export function OrderDetailPage() {
  const { orderId = '' } = useParams()
  const vm = useOrderDetailViewModel(orderId)
  const backLink = (
    <Link to={ROUTES.orders} className={styles.back}>
      <ArrowLeft size={16} aria-hidden="true" />
      {D.back}
    </Link>
  )

  if (vm.isLoading) {
    return (
      <>
        {backLink}
        <p className={styles.loading} role="status" aria-busy="true">
          {D.loading}
        </p>
      </>
    )
  }

  if (vm.loadErrorMessage || !vm.order) {
    return (
      <>
        {backLink}
        <ErrorState title={STRINGS.orders.errors.notFound} description={vm.loadErrorMessage ?? undefined} onRetry={vm.retry} />
      </>
    )
  }

  const order = vm.order
  const closed = order.status === 'cancelled' || order.status === 'returned'

  return (
    <>
      {backLink}
      <PageHeader
        title={D.title(order.orderNumber)}
        description={D.placedOn(formatDateLong(order.placedAt))}
        actions={
          <div className={styles.actions}>
            {vm.statusOptions.length > 0 && (
              <Button variant="outline" onClick={() => vm.openAction('status')}>
                {D.actions.updateStatus}
              </Button>
            )}
            {vm.canShip && <Button variant="outline" onClick={() => vm.openAction('ship')}>{D.actions.ship}</Button>}
            {vm.canLogReturn && (
              <Button variant="outline" onClick={() => vm.openAction('returnRequest')}>
                {D.actions.requestReturn}
              </Button>
            )}
            {vm.canCancel && (
              <Button variant="danger" onClick={() => vm.openAction('cancel')}>
                {D.actions.cancel}
              </Button>
            )}
          </div>
        }
      />
      <div className={styles.headingMeta} aria-label={STRINGS.orders.columns.status}>
        <OrderStatusBadge status={order.status} />
        {order.cancelReason && <span>{STRINGS.orders.cancelReasons[order.cancelReason]}</span>}
      </div>

      {vm.notice && (
        <div role="status" className={shared.notice}>
          <span>{vm.notice}</span>
          <Button variant="ghost" size="sm" onClick={vm.dismissNotice}>
            {STRINGS.common.close}
          </Button>
        </div>
      )}
      {closed && <p className={shared.muted}>{order.status === 'cancelled' ? D.cancelledNote : D.returnedNote}</p>}

      <div className={styles.layout}>
        <div className={styles.column}>
          <section className={styles.section} aria-labelledby="order-products-title">
            <h2 id="order-products-title" className={styles.sectionTitle}>
              {D.sections.products}
            </h2>
            <OrderLinesTable lines={order.lines} />
          </section>
          <OrderTotalsCard order={order} />
          <section className={styles.section} aria-labelledby="order-timeline-title">
            <h2 id="order-timeline-title" className={styles.sectionTitle}>
              {D.sections.timeline}
            </h2>
            <OrderTimeline events={order.timeline} />
          </section>
        </div>

        <aside className={styles.column} aria-label={D.sections.customer}>
          <CustomerCard order={order} />
          <ShippingCard address={order.shippingAddress} />
          <PaymentCard payment={order.payment} />
          <section className={styles.section} aria-labelledby="order-shipment-title">
            <h2 id="order-shipment-title" className={styles.sectionTitle}>
              {D.sections.shipment}
            </h2>
            <ShipmentTracking shipments={order.shipments} />
          </section>
          <section className={styles.section} aria-labelledby="order-returns-title">
            <h2 id="order-returns-title" className={styles.sectionTitle}>
              {D.sections.returns}
            </h2>
            <ReturnsPanel returns={order.returns} onDecide={(id) => vm.openAction('resolveReturn', { returnId: id })} />
          </section>
        </aside>
      </div>

      <section className={`${styles.section} ${styles.invoiceSection}`} aria-labelledby="order-invoice-title">
        <h2 id="order-invoice-title" className={styles.sectionTitle}>
          {D.sections.invoice}
        </h2>
        <InvoicePreview order={order} />
      </section>

      <OrderActionDrawer
        action={vm.action}
        order={order}
        statusOptions={vm.statusOptions}
        returnId={vm.activeReturnId}
        isSaving={vm.isSaving}
        saveError={vm.saveError}
        onClose={vm.closeAction}
        onStatus={(input) => vm.mutations.updateStatus.mutate(input)}
        onShip={(input) => vm.mutations.ship.mutate(input)}
        onCancel={(input) => vm.mutations.cancel.mutate(input)}
        onRequestReturn={(input) => vm.mutations.requestReturn.mutate(input)}
        onResolveReturn={(input) => vm.mutations.resolveReturn.mutate(input)}
      />
    </>
  )
}
