import { useNavigate } from 'react-router'
import { Download, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { STRINGS } from '@/constants/strings'
import { productNewPath } from '@/features/products/constants'
import { BulkActionBar } from '@/features/products/components/BulkActionBar'
import { ProductFilters } from '@/features/products/components/ProductFilters'
import { ProductTable } from '@/features/products/components/ProductTable'
import { useProductListViewModel } from '@/features/products/hooks/useProductListViewModel'
import styles from './ProductListPage.module.scss'

export function ProductListPage() {
  const navigate = useNavigate()
  const vm = useProductListViewModel()

  return (
    <>
      <PageHeader
        title={STRINGS.products.title}
        description={STRINGS.products.description}
        actions={
          <div className={styles.headerActions}>
            <Button
              variant="outline"
              leftIcon={<Download size={16} aria-hidden="true" />}
              onClick={() => vm.exportProducts()}
              loading={vm.isExporting}
            >
              {STRINGS.products.exportCsv}
            </Button>
            <Button leftIcon={<Plus size={16} aria-hidden="true" />} onClick={() => navigate(productNewPath)}>
              {STRINGS.products.addProduct}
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
      {vm.actionErrorMessage && (
        <p role="alert" className={styles.error}>
          {vm.actionErrorMessage}
        </p>
      )}

      <section className={styles.panel} aria-label={STRINGS.products.title}>
        <ProductFilters filters={vm.filters} hasActiveFilters={vm.hasActiveFilters} onChange={vm.setFilters} />

        {vm.selectedCount > 0 && (
          <BulkActionBar
            count={vm.selectedCount}
            busy={vm.isBusy}
            onPublish={() => vm.bulkPublish(true)}
            onUnpublish={() => vm.bulkPublish(false)}
            onDelete={vm.openBulkDelete}
            onClear={vm.clearSelection}
          />
        )}

        <ProductTable
          items={vm.items}
          isLoading={vm.isLoading}
          errorMessage={vm.loadErrorMessage}
          onRetry={vm.retryList}
          hasActiveFilters={vm.hasActiveFilters}
          allSelected={vm.allSelected}
          someSelected={vm.someSelected}
          isSelected={vm.isSelected}
          onToggleOne={vm.toggleOne}
          onToggleAll={vm.toggleAll}
          onEdit={vm.openEdit}
          onDuplicate={vm.duplicateProduct}
          onDelete={vm.openDelete}
          busy={vm.isBusy}
          page={vm.filters.page}
          pageSize={vm.pageSize}
          total={vm.total}
          onPageChange={vm.setPage}
        />
      </section>

      <ConfirmDialog
        open={vm.pendingDelete !== null}
        onClose={vm.cancelDelete}
        onConfirm={vm.confirmDelete}
        title={STRINGS.products.deleteOne.title}
        description={vm.pendingDelete ? STRINGS.products.deleteOne.description(vm.pendingDelete.name) : ''}
        confirmLabel={STRINGS.products.selection.delete}
        tone="danger"
        isProcessing={vm.isBusy}
      />
      <ConfirmDialog
        open={vm.bulkDeleteOpen}
        onClose={vm.closeBulkDelete}
        onConfirm={vm.confirmBulkDelete}
        title={STRINGS.products.bulk.deleteTitle}
        description={STRINGS.products.bulk.deleteDescription(vm.selectedCount)}
        confirmLabel={STRINGS.products.selection.delete}
        tone="danger"
        isProcessing={vm.isBusy}
      />
    </>
  )
}
