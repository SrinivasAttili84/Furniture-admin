import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Input } from '@/components/ui/input/Input'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import { OrderTable } from '@/features/orders/components/OrderTable'
import shared from '@/features/orders/components/OrderShared.module.scss'
import { useOrdersViewModel } from '@/features/orders/hooks/useOrdersViewModel'
import { ORDER_STATUSES, PAYMENT_STATUSES, type OrderStatus, type PaymentStatus } from '@/features/orders/types'

const O = STRINGS.orders

const STATUS_OPTIONS = [{ value: 'all', label: O.filters.allStatuses }, ...ORDER_STATUSES.map((status) => ({ value: status, label: O.statuses[status] }))]
const PAYMENT_OPTIONS = [{ value: 'all', label: O.filters.allPayments }, ...PAYMENT_STATUSES.map((status) => ({ value: status, label: O.paymentStatuses[status] }))]
const PERIOD_OPTIONS = [
  { value: 'all', label: O.filters.periodAll },
  { value: '7', label: O.filters.period7 },
  { value: '30', label: O.filters.period30 },
  { value: '90', label: O.filters.period90 },
]

export function OrdersPage() {
  const vm = useOrdersViewModel()
  return (
    <>
      <PageHeader title={O.title} description={O.description} />
      <section className={shared.panel} aria-label={O.title}>
        <div className={shared.toolbar}>
          <div className={shared.toolbarSearch}>
            <Input
              label={O.search.label}
              type="search"
              placeholder={O.search.placeholder}
              value={vm.search}
              leftIcon={<Search size={16} aria-hidden="true" />}
              onChange={(event) => vm.setSearch(event.target.value)}
            />
          </div>
          <Select
            label={O.filters.status}
            options={STATUS_OPTIONS}
            value={vm.status}
            onChange={(event) => vm.setStatus(event.target.value as OrderStatus | 'all')}
            wrapperClassName={shared.toolbarSelect}
          />
          <Select
            label={O.filters.payment}
            options={PAYMENT_OPTIONS}
            value={vm.paymentStatus}
            onChange={(event) => vm.setPaymentStatus(event.target.value as PaymentStatus | 'all')}
            wrapperClassName={shared.toolbarSelect}
          />
          <Select
            label={O.filters.period}
            options={PERIOD_OPTIONS}
            value={vm.periodDays === null ? 'all' : String(vm.periodDays)}
            onChange={(event) => vm.setPeriodDays(event.target.value === 'all' ? null : Number(event.target.value))}
            wrapperClassName={shared.toolbarSelect}
          />
          {vm.filtersActive && (
            <Button variant="ghost" onClick={vm.clearFilters} leftIcon={<X size={14} aria-hidden="true" />}>
              {O.filters.clear}
            </Button>
          )}
        </div>
        <OrderTable
          rows={vm.rows}
          total={vm.total}
          page={vm.page}
          pageSize={vm.pageSize}
          onPageChange={vm.setPage}
          isLoading={vm.isLoading}
          errorMessage={vm.errorMessage}
          onRetry={vm.retry}
          filtersActive={vm.filtersActive}
        />
      </section>
    </>
  )
}
