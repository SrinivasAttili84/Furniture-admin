import { Download, Plus, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog'
import { Input } from '@/components/ui/input/Input'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import { ReturnCaseFormModal } from '@/features/returns/components/ReturnCaseFormModal'
import { ReturnCaseTable } from '@/features/returns/components/ReturnCaseTable'
import { PERIOD_OPTIONS, RETURNS_TABS, useReturnsViewModel, type ReturnsTab } from '@/features/returns/hooks/useReturnsViewModel'
import type { CaseStatus } from '@/features/returns/types'
import { formatCurrencyINR } from '@/lib/formatters'
import styles from './ReturnsPage.module.scss'

const R = STRINGS.returns

const STATUS_OPTIONS: { value: CaseStatus | 'all'; label: string }[] = [
  { value: 'all', label: R.filters.allStatuses },
  { value: 'requested', label: R.status.requested },
  { value: 'approved', label: R.status.approved },
  { value: 'rejected', label: R.status.rejected },
  { value: 'completed', label: R.status.completed },
]

const PERIOD_SELECT = PERIOD_OPTIONS.map((days) => ({
  value: days === null ? 'all' : String(days),
  label: days === null ? R.filters.allTime : R.filters.days(days),
}))

export function ReturnsPage() {
  const vm = useReturnsViewModel()

  return (
    <>
      <PageHeader
        title={R.title}
        description={R.description}
        actions={
          <div className={styles.headerActions}>
            <Button variant="outline" leftIcon={<Download size={16} aria-hidden="true" />} onClick={vm.exportCsv} disabled={vm.rows.length === 0}>
              {R.exportCsv}
            </Button>
            <Button leftIcon={<Plus size={16} aria-hidden="true" />} onClick={vm.openComplaint}>
              {R.logComplaint}
            </Button>
          </div>
        }
      />

      {vm.notice && (
        <div role="status" className={styles.notice}>
          <span>{vm.notice}</span>
          <button type="button" className={styles.noticeClose} onClick={vm.dismissNotice} aria-label={STRINGS.common.close}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {vm.actionError && (
        <p role="alert" className={styles.error}>
          {vm.actionError}
        </p>
      )}

      <div className={styles.kpis}>
        <Kpi label={R.kpis.open} value={String(vm.kpis.open)} />
        <Kpi label={R.kpis.approved} value={String(vm.kpis.approved)} />
        <Kpi label={R.kpis.refundPending} value={formatCurrencyINR(vm.kpis.refundPending)} />
        <Kpi label={R.kpis.refunded} value={formatCurrencyINR(vm.kpis.refunded)} />
      </div>

      <div className={styles.tabs} role="tablist" aria-label={R.title}>
        {RETURNS_TABS.map((tab: ReturnsTab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={vm.tab === tab}
            className={vm.tab === tab ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => vm.setTab(tab)}
          >
            {R.tabs[tab]}
          </button>
        ))}
      </div>

      <section className={styles.panel} aria-label={R.tabs[vm.tab]}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Input
              label={R.search.label}
              type="search"
              placeholder={R.search.placeholder}
              value={vm.search}
              leftIcon={<Search size={16} aria-hidden="true" />}
              onChange={(event) => vm.setSearch(event.target.value)}
            />
          </div>
          <Select
            label={R.filters.status}
            options={STATUS_OPTIONS}
            value={vm.status}
            onChange={(event) => vm.setStatus(event.target.value as CaseStatus | 'all')}
            wrapperClassName={styles.select}
          />
          <Select
            label={R.filters.period}
            options={PERIOD_SELECT}
            value={vm.periodDays === null ? 'all' : String(vm.periodDays)}
            onChange={(event) => vm.setPeriodDays(event.target.value === 'all' ? null : Number(event.target.value))}
            wrapperClassName={styles.select}
          />
          {vm.filtersActive && (
            <Button variant="ghost" onClick={vm.clearFilters} leftIcon={<X size={14} aria-hidden="true" />}>
              {R.filters.clear}
            </Button>
          )}
        </div>

        <ReturnCaseTable
          rows={vm.rows}
          isLoading={vm.isLoading}
          errorMessage={vm.errorMessage}
          onRetry={vm.retry}
          filtersActive={vm.filtersActive}
          refundsTab={vm.tab === 'refunds'}
          busy={vm.busy}
          onApprove={vm.approve}
          onReject={vm.askReject}
          onComplete={vm.complete}
          onRefund={vm.markRefundProcessed}
        />
      </section>

      {vm.complaintOpen && (
        <ReturnCaseFormModal
          orders={vm.deliveredOrders}
          ordersLoading={vm.ordersLoading}
          isSaving={vm.isCreating}
          saveError={vm.createError}
          onClose={vm.closeComplaint}
          onSubmit={vm.createComplaint}
        />
      )}

      <ConfirmDialog
        open={vm.pendingReject !== null}
        onClose={vm.cancelReject}
        onConfirm={vm.confirmReject}
        title={R.rejectTitle}
        description={vm.pendingReject ? R.rejectDescription(vm.pendingReject.caseNumber) : ''}
        confirmLabel={R.confirmReject}
        tone="danger"
        isProcessing={vm.busy}
      />
    </>
  )
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.kpi}>
      <span className={styles.kpiLabel}>{label}</span>
      <span className={styles.kpiValue}>{value}</span>
    </div>
  )
}
