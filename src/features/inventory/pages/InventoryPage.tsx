import { Plus, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog'
import { Input } from '@/components/ui/input/Input'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import { InventoryKpis } from '@/features/inventory/components/InventoryKpis'
import { AdjustStockModal, DamageStockModal, TransferStockModal, WriteOffModal } from '@/features/inventory/components/StockActionModals'
import { StockLevelTable } from '@/features/inventory/components/StockLevelTable'
import { PurchaseOrderFormModal } from '@/features/inventory/components/PurchaseOrderFormModal'
import { PurchaseOrderTable } from '@/features/inventory/components/PurchaseOrderTable'
import { ReceiveStockModal } from '@/features/inventory/components/ReceiveStockModal'
import { SupplierFormModal } from '@/features/inventory/components/SupplierFormModal'
import { SupplierTable } from '@/features/inventory/components/SupplierTable'
import { TransactionTable } from '@/features/inventory/components/TransactionTable'
import { WarehouseFormModal } from '@/features/inventory/components/WarehouseFormModal'
import { WarehouseTable } from '@/features/inventory/components/WarehouseTable'
import { INVENTORY_TABS, useInventoryViewModel, type InventoryTab } from '@/features/inventory/hooks/useInventoryViewModel'
import { TRANSACTION_TYPES, type StockLevelRow } from '@/features/inventory/types'
import shared from '@/features/inventory/components/InventoryShared.module.scss'
import styles from './InventoryPage.module.scss'

const I = STRINGS.inventory

const STATUS_OPTIONS = [
  { value: 'all', label: I.stock.filters.allStatuses },
  { value: 'in', label: I.status.in },
  { value: 'low', label: I.status.low },
  { value: 'out', label: I.status.out },
]

export function InventoryPage() {
  const vm = useInventoryViewModel()
  const tab = vm.tab
  const modal = vm.modal
  const findLevel = (productId: string, warehouseId: string): StockLevelRow | undefined =>
    vm.allLevels.find((row) => row.productId === productId && row.warehouseId === warehouseId)

  const warehouseOptions = [
    { value: 'all', label: I.stock.filters.allWarehouses },
    ...vm.warehouses.map((warehouse) => ({ value: warehouse.id, label: `${warehouse.name} (${warehouse.code})` })),
  ]
  const categoryOptions = [
    { value: 'all', label: I.stock.filters.allCategories },
    ...vm.categoryOptions.map((category) => ({ value: category, label: category })),
  ]
  const typeOptions = [
    { value: 'all', label: I.transactions.filters.allTypes },
    ...TRANSACTION_TYPES.map((type) => ({ value: type, label: I.transactions.types[type] })),
  ]
  const txWarehouseOptions = [
    { value: 'all', label: I.transactions.filters.allWarehouses },
    ...vm.warehouses.map((warehouse) => ({ value: warehouse.id, label: warehouse.name })),
  ]

  const headerAction: Partial<Record<InventoryTab, { label: string; onClick: () => void }>> = {
    stock: { label: I.stock.newAdjustment, onClick: () => vm.openModal({ kind: 'adjust' }) },
    warehouses: { label: I.warehouses.add, onClick: () => vm.openModal({ kind: 'warehouse', warehouse: null }) },
    damaged: { label: I.stock.newDamage, onClick: () => vm.openModal({ kind: 'damage' }) },
    suppliers: { label: I.suppliers.add, onClick: () => vm.openModal({ kind: 'supplier', supplier: null }) },
    purchaseOrders: { label: I.purchaseOrders.create, onClick: () => vm.openModal({ kind: 'purchaseOrder' }) },
  }
  const action = headerAction[tab]

  return (
    <>
      <PageHeader
        title={I.title}
        description={I.description}
        actions={
          action ? (
            <Button leftIcon={<Plus size={16} aria-hidden="true" />} onClick={action.onClick}>
              {action.label}
            </Button>
          ) : undefined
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
      {vm.errors.rowAction && (
        <p role="alert" className={styles.error}>
          {vm.errors.rowAction}
        </p>
      )}

      <InventoryKpis totals={vm.totals} isLoading={vm.kpisLoading} />

      <div className={styles.tabs} role="tablist" aria-label={I.title}>
        {INVENTORY_TABS.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            id={`inventory-tab-${item}`}
            aria-selected={tab === item}
            aria-controls="inventory-panel"
            className={`${styles.tab} ${tab === item ? styles.tabActive : ''}`}
            onClick={() => vm.setTab(item)}
          >
            {I.tabs[item]}
          </button>
        ))}
      </div>

      <section id="inventory-panel" role="tabpanel" aria-labelledby={`inventory-tab-${tab}`} className={shared.panel}>
        {tab === 'stock' && (
          <>
            <div className={shared.toolbar}>
              <div className={shared.toolbarSearch}>
                <Input
                  label={I.stock.search.label}
                  type="search"
                  placeholder={I.stock.search.placeholder}
                  value={vm.stockFilters.search}
                  leftIcon={<Search size={16} aria-hidden="true" />}
                  onChange={(event) => vm.setStockFilter({ search: event.target.value })}
                />
              </div>
              <Select label={I.stock.filters.warehouse} options={warehouseOptions} value={vm.stockFilters.warehouseId} onChange={(event) => vm.setStockFilter({ warehouseId: event.target.value })} wrapperClassName={shared.toolbarSelect} />
              <Select label={I.stock.filters.status} options={STATUS_OPTIONS} value={vm.stockFilters.status} onChange={(event) => vm.setStockFilter({ status: event.target.value as typeof vm.stockFilters.status })} wrapperClassName={shared.toolbarSelect} />
              <Select label={I.stock.filters.category} options={categoryOptions} value={vm.stockFilters.category} onChange={(event) => vm.setStockFilter({ category: event.target.value })} wrapperClassName={shared.toolbarSelect} />
              {vm.stockFiltersActive && (
                <Button variant="ghost" className={styles.clearButton} onClick={vm.clearStockFilters} leftIcon={<X size={14} aria-hidden="true" />}>
                  {I.stock.filters.clear}
                </Button>
              )}
            </div>
            <StockLevelTable
              rows={vm.stockRows}
              mode="stock"
              isLoading={vm.isLoading}
              errorMessage={vm.loadErrorMessage}
              onRetry={vm.retryLoad}
              filtersActive={vm.stockFiltersActive}
              onAdjust={(row) => vm.openModal({ kind: 'adjust', productId: row.productId, warehouseId: row.warehouseId })}
              onTransfer={(row) => vm.openModal({ kind: 'transfer', productId: row.productId, fromWarehouseId: row.warehouseId })}
              onDamage={(row) => vm.openModal({ kind: 'damage', productId: row.productId, warehouseId: row.warehouseId })}
              onWriteOff={() => undefined}
            />
          </>
        )}

        {tab === 'warehouses' && (
          <WarehouseTable
            rows={vm.warehouseUsage}
            isLoading={vm.isLoading}
            errorMessage={vm.loadErrorMessage}
            onRetry={vm.retryLoad}
            onEdit={(warehouse) => vm.openModal({ kind: 'warehouse', warehouse })}
          />
        )}

        {tab === 'transactions' && (
          <>
            <div className={shared.toolbar}>
              <div className={shared.toolbarSearch}>
                <Input
                  label={I.transactions.search.label}
                  type="search"
                  placeholder={I.transactions.search.placeholder}
                  value={vm.txFilters.search}
                  leftIcon={<Search size={16} aria-hidden="true" />}
                  onChange={(event) => vm.setTxFilter({ search: event.target.value })}
                />
              </div>
              <Select label={I.transactions.filters.type} options={typeOptions} value={vm.txFilters.type} onChange={(event) => vm.setTxFilter({ type: event.target.value as typeof vm.txFilters.type })} wrapperClassName={shared.toolbarSelect} />
              <Select label={I.transactions.filters.warehouse} options={txWarehouseOptions} value={vm.txFilters.warehouseId} onChange={(event) => vm.setTxFilter({ warehouseId: event.target.value })} wrapperClassName={shared.toolbarSelect} />
              {vm.txFiltersActive && (
                <Button variant="ghost" className={styles.clearButton} onClick={vm.clearTxFilters} leftIcon={<X size={14} aria-hidden="true" />}>
                  {I.transactions.filters.clear}
                </Button>
              )}
            </div>
            <TransactionTable
              rows={vm.transactions}
              isLoading={vm.isLoading}
              errorMessage={vm.loadErrorMessage}
              onRetry={vm.retryLoad}
              filtersActive={vm.txFiltersActive}
            />
          </>
        )}

        {tab === 'damaged' && (
          <>
            <p className={styles.hint}>{I.damaged.description}</p>
            <StockLevelTable
              rows={vm.damagedRows}
              mode="damaged"
              isLoading={vm.isLoading}
              errorMessage={vm.loadErrorMessage}
              onRetry={vm.retryLoad}
              filtersActive={false}
              onAdjust={() => undefined}
              onTransfer={() => undefined}
              onDamage={() => undefined}
              onWriteOff={(row) => vm.openModal({ kind: 'writeOff', productId: row.productId, warehouseId: row.warehouseId, damaged: row.damaged })}
            />
          </>
        )}

        {tab === 'suppliers' && (
          <SupplierTable
            rows={vm.suppliers}
            isLoading={vm.isLoading}
            errorMessage={vm.loadErrorMessage}
            onRetry={vm.retryLoad}
            onEdit={(supplier) => vm.openModal({ kind: 'supplier', supplier })}
            onDelete={vm.requestDeleteSupplier}
            busy={vm.isRowBusy}
          />
        )}

        {tab === 'purchaseOrders' && (
          <PurchaseOrderTable
            rows={vm.purchaseOrders}
            isLoading={vm.isLoading}
            errorMessage={vm.loadErrorMessage}
            onRetry={vm.retryLoad}
            onSend={(order) => vm.mutations.sendPurchaseOrder.mutate(order.id)}
            onReceive={(order) => vm.openModal({ kind: 'receive', order })}
            onCancel={(order) => vm.mutations.cancelPurchaseOrder.mutate(order.id)}
            busy={vm.isRowBusy}
          />
        )}
      </section>

      {modal?.kind === 'adjust' && (
        <AdjustStockModal
          initial={modal}
          products={vm.productOptions}
          warehouses={vm.warehouses}
          levels={vm.allLevels}
          isSaving={vm.mutations.adjust.isPending}
          saveError={vm.errors.adjust}
          onClose={vm.closeModal}
          onSubmit={(values) => vm.mutations.adjust.mutate(values)}
        />
      )}
      {modal?.kind === 'transfer' && (
        <TransferStockModal
          initial={modal}
          products={vm.productOptions}
          warehouses={vm.warehouses}
          levels={vm.allLevels}
          isSaving={vm.mutations.transfer.isPending}
          saveError={vm.errors.transfer}
          onClose={vm.closeModal}
          onSubmit={(values) => vm.mutations.transfer.mutate(values)}
        />
      )}
      {modal?.kind === 'damage' && (
        <DamageStockModal
          initial={modal}
          products={vm.productOptions}
          warehouses={vm.warehouses}
          levels={vm.allLevels}
          isSaving={vm.mutations.damage.isPending}
          saveError={vm.errors.damage}
          onClose={vm.closeModal}
          onSubmit={(values) => vm.mutations.damage.mutate(values)}
        />
      )}
      {modal?.kind === 'writeOff' && (
        <WriteOffModal
          productName={findLevel(modal.productId, modal.warehouseId)?.productName ?? ''}
          productId={modal.productId}
          warehouseId={modal.warehouseId}
          damaged={modal.damaged}
          isSaving={vm.mutations.writeOff.isPending}
          saveError={vm.errors.writeOff}
          onClose={vm.closeModal}
          onSubmit={(values) => vm.mutations.writeOff.mutate(values)}
        />
      )}
      {modal?.kind === 'warehouse' && (
        <WarehouseFormModal
          initial={modal.warehouse}
          isSaving={vm.mutations.saveWarehouse.isPending}
          saveError={vm.errors.warehouse}
          onClose={vm.closeModal}
          onSubmit={(input) => vm.mutations.saveWarehouse.mutate({ id: modal.warehouse?.id ?? null, input })}
        />
      )}
      {modal?.kind === 'supplier' && (
        <SupplierFormModal
          initial={modal.supplier}
          isSaving={vm.mutations.saveSupplier.isPending}
          saveError={vm.errors.supplier}
          onClose={vm.closeModal}
          onSubmit={(input) => vm.mutations.saveSupplier.mutate({ id: modal.supplier?.id ?? null, input })}
        />
      )}
      {modal?.kind === 'purchaseOrder' && (
        <PurchaseOrderFormModal
          suppliers={vm.suppliers}
          warehouses={vm.warehouses}
          products={vm.productOptions}
          isSaving={vm.mutations.createPurchaseOrder.isPending}
          saveError={vm.errors.purchaseOrder}
          onClose={vm.closeModal}
          onSubmit={(input) => vm.mutations.createPurchaseOrder.mutate(input)}
        />
      )}
      {modal?.kind === 'receive' && (
        <ReceiveStockModal
          order={modal.order}
          isSaving={vm.mutations.receivePurchaseOrder.isPending}
          saveError={vm.errors.receive}
          onClose={vm.closeModal}
          onSubmit={(input) => vm.mutations.receivePurchaseOrder.mutate({ id: modal.order.id, input })}
        />
      )}

      <ConfirmDialog
        open={vm.pendingDelete !== null}
        onClose={vm.cancelDeleteSupplier}
        onConfirm={vm.confirmDeleteSupplier}
        title={I.suppliers.deleteTitle}
        description={vm.pendingDelete ? I.suppliers.deleteDescription(vm.pendingDelete.name) : ''}
        confirmLabel={STRINGS.products.selection.delete}
        tone="danger"
        isProcessing={vm.isRowBusy}
      />
    </>
  )
}
