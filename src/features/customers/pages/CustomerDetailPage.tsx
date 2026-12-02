import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button/Button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { ErrorState } from '@/components/ui/feedback/ErrorState'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'
import { AccountStatusBadge, SegmentBadge } from '@/features/customers/components/CustomerBadges'
import { AddressBook } from '@/features/customers/components/AddressBook'
import { AddressDrawer, TicketDrawer } from '@/features/customers/components/CustomerDrawers'
import shared from '@/features/customers/components/CustomerShared.module.scss'
import { SupportHistory } from '@/features/customers/components/SupportHistory'
import { WishlistInsights } from '@/features/customers/components/WishlistInsights'
import { useCustomerDetailViewModel } from '@/features/customers/hooks/useCustomerDetailViewModel'
import type { AccountStatus } from '@/features/customers/types'
import { OrderStatusBadge, PaymentStatusBadge } from '@/features/orders/components/OrderBadges'
import type { Address, OrderSummary } from '@/features/orders/types'
import { formatCurrencyINR, formatDateLong, formatDateShort, formatNumber } from '@/lib/formatters'
import styles from './CustomerDetailPage.module.scss'

const P = STRINGS.customers.profile

export function CustomerDetailPage() {
  const { customerId = '' } = useParams()
  const navigate = useNavigate()
  const vm = useCustomerDetailViewModel(customerId)
  const backLink = (
    <Link to={ROUTES.customers} className={styles.back}>
      <ArrowLeft size={16} aria-hidden="true" />
      {P.back}
    </Link>
  )

  if (vm.isLoading) {
    return (
      <>
        {backLink}
        <p className={styles.loading} role="status" aria-busy="true">
          {P.loading}
        </p>
      </>
    )
  }
  if (vm.loadErrorMessage || !vm.customer) {
    return (
      <>
        {backLink}
        <ErrorState title={STRINGS.customers.errors.notFound} description={vm.loadErrorMessage ?? undefined} onRetry={vm.retry} />
      </>
    )
  }

  const customer = vm.customer
  const { stats } = customer
  const closed = customer.accountStatus === 'closed'
  const statusAction = (next: AccountStatus) => vm.requestStatus(next)

  const purchaseColumns: DataTableColumn<OrderSummary>[] = [
    { id: 'order', header: STRINGS.orders.columns.order, cell: (row) => <span className={shared.primaryText}>{row.orderNumber}</span> },
    { id: 'placed', header: STRINGS.orders.columns.placed, cell: (row) => <span className={shared.numeric}>{formatDateShort(row.placedAt)}</span> },
    { id: 'items', header: STRINGS.orders.columns.items, cell: (row) => STRINGS.orders.itemCount(row.itemCount) },
    { id: 'total', header: STRINGS.orders.columns.total, align: 'end', cell: (row) => <span className={shared.numeric}>{formatCurrencyINR(row.grandTotal)}</span> },
    { id: 'payment', header: STRINGS.orders.columns.payment, cell: (row) => <PaymentStatusBadge status={row.paymentStatus} /> },
    { id: 'status', header: STRINGS.orders.columns.status, cell: (row) => <OrderStatusBadge status={row.status} /> },
    {
      id: 'actions',
      header: STRINGS.orders.columns.actions,
      align: 'end',
      cell: (row) => (
        <Button size="sm" variant="outline" onClick={() => navigate(`${ROUTES.orders}/${row.id}`)} aria-label={`${STRINGS.orders.view}: ${row.orderNumber}`}>
          {STRINGS.orders.view}
        </Button>
      ),
    },
  ]

  const confirmCopy = (() => {
    const name = customer.name
    if (vm.pendingStatus === 'suspended') return { title: P.confirm.suspendTitle, description: P.confirm.suspendDescription(name) }
    if (vm.pendingStatus === 'closed') return { title: P.confirm.closeTitle, description: P.confirm.closeDescription(name) }
    return { title: P.confirm.reactivateTitle, description: P.confirm.reactivateDescription(name) }
  })()

  return (
    <>
      {backLink}
      <PageHeader
        title={customer.name}
        description={P.memberSince(formatDateLong(customer.createdAt))}
        actions={
          <div className={styles.actions}>
            {customer.accountStatus === 'suspended' && <Button variant="outline" onClick={() => statusAction('active')}>{P.actions.reactivate}</Button>}
            {customer.accountStatus === 'active' && <Button variant="outline" onClick={() => statusAction('suspended')}>{P.actions.suspend}</Button>}
            {!closed && (
              <Button variant="danger" onClick={() => statusAction('closed')}>
                {P.actions.close}
              </Button>
            )}
          </div>
        }
      />
      <p className={styles.meta}>
        <SegmentBadge segment={stats.segment} />
        <AccountStatusBadge status={customer.accountStatus} />
        <span>{STRINGS.customers.segmentHints[stats.segment]}</span>
      </p>

      {vm.notice && (
        <div role="status" className={shared.notice}>
          <span>{vm.notice}</span>
          <Button variant="ghost" size="sm" onClick={vm.dismissNotice}>
            {STRINGS.common.close}
          </Button>
        </div>
      )}
      {vm.rowError && (
        <p role="alert" className={shared.alert}>
          {vm.rowError}
        </p>
      )}

      <div className={shared.kpis}>
        {[
          { label: P.stats.totalOrders, value: formatNumber(stats.totalOrders) },
          { label: P.stats.lifetimeValue, value: formatCurrencyINR(stats.lifetimeValue) },
          { label: P.stats.averageOrder, value: formatCurrencyINR(stats.averageOrder) },
          { label: P.stats.lastOrder, value: stats.lastOrderAt ? formatDateShort(stats.lastOrderAt) : STRINGS.customers.neverOrdered },
          { label: P.stats.wishlistItems, value: formatNumber(stats.wishlistItems) },
          { label: P.stats.openTickets, value: formatNumber(stats.openTickets) },
        ].map((stat) => (
          <section key={stat.label} className={shared.kpi} aria-label={stat.label}>
            <span className={shared.kpiLabel}>{stat.label}</span>
            <span className={shared.kpiValue}>{stat.value}</span>
          </section>
        ))}
      </div>

      <div className={styles.layout}>
        <div className={styles.column}>
          <section className={styles.section} aria-labelledby="purchase-history-title">
            <h2 id="purchase-history-title" className={styles.sectionTitle}>
              {P.sections.purchases}
            </h2>
            <DataTable
              caption={P.sections.purchases}
              columns={purchaseColumns}
              rows={customer.purchases}
              getRowId={(row) => row.id}
              emptyTitle={P.noPurchases}
              embedded
            />
          </section>
          <section className={styles.section} aria-labelledby="support-history-title">
            <h2 id="support-history-title" className={styles.sectionTitle}>
              {P.sections.support}
            </h2>
            <SupportHistory
              tickets={customer.tickets}
              busy={vm.isRowBusy}
              onAdd={vm.openTicket}
              onSetStatus={(ticket, status) => vm.mutations.setTicketStatus.mutate({ ticketId: ticket.id, status })}
            />
          </section>
        </div>

        <aside className={styles.column} aria-label={P.sections.contact}>
          <section className={shared.card} aria-labelledby="contact-title">
            <h2 id="contact-title" className={shared.cardTitle}>
              {P.sections.contact}
            </h2>
            <dl className={shared.definitions}>
              <dt>{P.contactEmail}</dt>
              <dd>{customer.email}</dd>
              <dt>{P.contactPhone}</dt>
              <dd>{customer.phone}</dd>
              <dt>{P.marketing}</dt>
              <dd>{customer.marketingOptIn ? P.marketingOn : P.marketingOff}</dd>
            </dl>
          </section>

          <section className={styles.section} aria-labelledby="address-book-title">
            <h2 id="address-book-title" className={styles.sectionTitle}>
              {P.sections.addresses}
            </h2>
            <AddressBook
              addresses={customer.addresses}
              busy={vm.isRowBusy}
              onAdd={() => vm.openAddress(null)}
              onEdit={(address: Address) => vm.openAddress(address)}
              onRemove={(address: Address) => vm.mutations.removeAddress.mutate(address.id)}
              onSetDefault={(address: Address) => vm.mutations.setDefaultAddress.mutate(address.id)}
            />
          </section>

          <section className={styles.section} aria-labelledby="wishlist-title">
            <h2 id="wishlist-title" className={styles.sectionTitle}>
              {P.sections.wishlist}
            </h2>
            <WishlistInsights items={customer.wishlist} />
          </section>
        </aside>
      </div>

      <AddressDrawer
        open={vm.drawer?.kind === 'address'}
        address={vm.drawer?.kind === 'address' ? vm.drawer.address : null}
        isSaving={vm.mutations.saveAddress.isPending}
        saveError={vm.drawerError}
        onClose={vm.closeDrawer}
        onSubmit={(input) => vm.mutations.saveAddress.mutate({ addressId: vm.drawer?.kind === 'address' && vm.drawer.address ? vm.drawer.address.id : null, input })}
      />
      <TicketDrawer
        open={vm.drawer?.kind === 'ticket'}
        isSaving={vm.mutations.addTicket.isPending}
        saveError={vm.drawerError}
        onClose={vm.closeDrawer}
        onSubmit={(input) => vm.mutations.addTicket.mutate(input)}
      />

      <ConfirmDialog
        open={vm.pendingStatus !== null}
        onClose={vm.cancelStatus}
        onConfirm={vm.confirmStatus}
        title={confirmCopy.title}
        description={confirmCopy.description}
        confirmLabel={P.confirm.confirm}
        tone={vm.pendingStatus === 'active' ? 'default' : 'danger'}
        isProcessing={vm.isStatusSaving}
      />
    </>
  )
}
