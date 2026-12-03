import { Plus, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog'
import { Input } from '@/components/ui/input/Input'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import { CampaignFormModal } from '@/features/promotions/components/CampaignFormModal'
import { CampaignTable } from '@/features/promotions/components/CampaignTable'
import { CouponFormModal } from '@/features/promotions/components/CouponFormModal'
import { CouponTable } from '@/features/promotions/components/CouponTable'
import { CouponTester } from '@/features/promotions/components/CouponTester'
import { usePromotionsViewModel } from '@/features/promotions/hooks/usePromotionsViewModel'
import type { CampaignInput, CouponInput, CouponStatusFilter, PromotionsTab } from '@/features/promotions/types'
import styles from './PromotionsPage.module.scss'

const P = STRINGS.promotions

const STATUS_OPTIONS: { value: CouponStatusFilter; label: string }[] = [
  { value: 'all', label: P.filters.allStatuses },
  { value: 'active', label: P.status.active },
  { value: 'scheduled', label: P.status.scheduled },
  { value: 'expired', label: P.status.expired },
  { value: 'disabled', label: P.status.disabled },
]

const TABS: PromotionsTab[] = ['coupons', 'campaigns']

export function PromotionsPage() {
  const vm = usePromotionsViewModel()
  const editingCoupon = vm.couponEditor?.mode === 'edit' ? vm.couponEditor.coupon : undefined
  const editingCampaign = vm.campaignEditor?.mode === 'edit' ? vm.campaignEditor.campaign : undefined
  const busy = vm.isSavingCoupon || vm.isTogglingCoupon || vm.isDeleting

  const headerAction =
    vm.tab === 'coupons'
      ? { label: P.addCoupon, onClick: vm.openCreateCoupon }
      : { label: P.addCampaign, onClick: vm.openCreateCampaign }

  return (
    <>
      <PageHeader
        title={P.title}
        description={P.description}
        actions={
          <Button leftIcon={<Plus size={16} aria-hidden="true" />} onClick={headerAction.onClick}>
            {headerAction.label}
          </Button>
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
      {vm.deleteError && (
        <p role="alert" className={styles.error}>
          {vm.deleteError}
        </p>
      )}

      <div className={styles.tabs} role="tablist" aria-label={P.title}>
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={vm.tab === tab}
            className={vm.tab === tab ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => vm.setTab(tab)}
          >
            {P.tabs[tab]}
          </button>
        ))}
      </div>

      <div className={styles.layout}>
        <section className={styles.panel} aria-label={P.tabs[vm.tab]}>
          {vm.tab === 'coupons' ? (
            <>
              <div className={styles.toolbar}>
                <div className={styles.search}>
                  <Input
                    label={P.search.label}
                    type="search"
                    placeholder={P.search.placeholder}
                    value={vm.search}
                    leftIcon={<Search size={16} aria-hidden="true" />}
                    onChange={(event) => vm.setSearch(event.target.value)}
                  />
                </div>
                <Select
                  label={P.filters.status}
                  options={STATUS_OPTIONS}
                  value={vm.statusFilter}
                  onChange={(event) => vm.setStatusFilter(event.target.value as CouponStatusFilter)}
                  wrapperClassName={styles.select}
                />
                {vm.filtersActive && (
                  <Button variant="ghost" onClick={vm.clearFilters} leftIcon={<X size={14} aria-hidden="true" />}>
                    {P.filters.clear}
                  </Button>
                )}
              </div>
              <CouponTable
                rows={vm.couponRows}
                isLoading={vm.couponsLoading}
                errorMessage={vm.couponsError}
                onRetry={vm.retryCoupons}
                filtersActive={vm.filtersActive}
                busy={busy}
                onToggle={(row) => vm.toggleCoupon(row.coupon)}
                onEdit={(row) => vm.openEditCoupon(row.coupon)}
                onDelete={(row) => vm.askDeleteCoupon(row.coupon)}
              />
            </>
          ) : (
            <CampaignTable
              rows={vm.campaignRows}
              isLoading={vm.campaignsLoading}
              errorMessage={vm.campaignsError}
              onRetry={vm.retryCampaigns}
              busy={busy}
              onEdit={(row) => vm.openEditCampaign(row.campaign)}
              onDelete={vm.askDeleteCampaign}
            />
          )}
        </section>

        <CouponTester coupons={vm.coupons} products={vm.products} today={vm.today} />
      </div>

      {vm.couponEditor && (
        <CouponFormModal
          key={editingCoupon?.id ?? 'new-coupon'}
          initial={editingCoupon}
          campaigns={vm.campaigns}
          products={vm.products}
          isSaving={vm.isSavingCoupon}
          saveError={vm.couponSaveError}
          onClose={vm.closeCouponEditor}
          onSubmit={(input: CouponInput) => vm.saveCoupon(editingCoupon?.id ?? null, input)}
        />
      )}

      {vm.campaignEditor && (
        <CampaignFormModal
          key={editingCampaign?.id ?? 'new-campaign'}
          initial={editingCampaign}
          isSaving={vm.isSavingCampaign}
          saveError={vm.campaignSaveError}
          onClose={vm.closeCampaignEditor}
          onSubmit={(input: CampaignInput) => vm.saveCampaign(editingCampaign?.id ?? null, input)}
        />
      )}

      <ConfirmDialog
        open={vm.pendingDelete !== null}
        onClose={vm.cancelDelete}
        onConfirm={vm.confirmDelete}
        title={vm.pendingDelete?.kind === 'campaign' ? P.deleteCampaignTitle : P.deleteCouponTitle}
        description={
          vm.pendingDelete?.kind === 'campaign'
            ? P.deleteCampaignDescription(vm.pendingDelete.label)
            : vm.pendingDelete
              ? P.deleteCouponDescription(vm.pendingDelete.label)
              : ''
        }
        confirmLabel={P.confirmDelete}
        tone="danger"
        isProcessing={vm.isDeleting}
      />
    </>
  )
}
