import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Input } from '@/components/ui/input/Input'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import { CustomerTable } from '@/features/customers/components/CustomerTable'
import shared from '@/features/customers/components/CustomerShared.module.scss'
import { useCustomersViewModel } from '@/features/customers/hooks/useCustomersViewModel'
import { ACCOUNT_STATUSES, SEGMENTS, type AccountStatus, type Segment } from '@/features/customers/types'

const C = STRINGS.customers

const STATUS_OPTIONS = [{ value: 'all', label: C.filters.allStatuses }, ...ACCOUNT_STATUSES.map((status) => ({ value: status, label: C.status[status] }))]
const SEGMENT_OPTIONS = [{ value: 'all', label: C.filters.allSegments }, ...SEGMENTS.map((segment) => ({ value: segment, label: C.segments[segment] }))]

export function CustomersPage() {
  const vm = useCustomersViewModel()
  return (
    <>
      <PageHeader title={C.title} description={C.description} />
      <section className={shared.panel} aria-label={C.title}>
        <dl className={shared.legend} aria-label={C.filters.segment}>
          {SEGMENTS.map((segment) => (
            <div key={segment} className={shared.legendItem}>
              <dt className={shared.primaryText}>{C.segments[segment]}</dt>
              <dd className={shared.secondaryText}>{C.segmentHints[segment]}</dd>
            </div>
          ))}
        </dl>
        <div className={shared.toolbar}>
          <div className={shared.toolbarSearch}>
            <Input
              label={C.search.label}
              type="search"
              placeholder={C.search.placeholder}
              value={vm.search}
              leftIcon={<Search size={16} aria-hidden="true" />}
              onChange={(event) => vm.setSearch(event.target.value)}
            />
          </div>
          <Select
            label={C.filters.status}
            options={STATUS_OPTIONS}
            value={vm.accountStatus}
            onChange={(event) => vm.setAccountStatus(event.target.value as AccountStatus | 'all')}
            wrapperClassName={shared.toolbarSelect}
          />
          <Select
            label={C.filters.segment}
            options={SEGMENT_OPTIONS}
            value={vm.segment}
            onChange={(event) => vm.setSegment(event.target.value as Segment | 'all')}
            wrapperClassName={shared.toolbarSelect}
          />
          {vm.filtersActive && (
            <Button variant="ghost" onClick={vm.clearFilters} leftIcon={<X size={14} aria-hidden="true" />}>
              {C.filters.clear}
            </Button>
          )}
        </div>
        <CustomerTable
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
