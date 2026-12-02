import { Plus, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog'
import { Input } from '@/components/ui/input/Input'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import { CategoryFormModal } from '@/features/categories/components/CategoryFormModal'
import { CategoryTable } from '@/features/categories/components/CategoryTable'
import { useCategoriesViewModel } from '@/features/categories/hooks/useCategoriesViewModel'
import type { CategoryInput } from '@/features/categories/types'
import { getSiblings } from '@/features/categories/utils/categoryTree'
import styles from './CategoriesPage.module.scss'

const C = STRINGS.categories

const STATUS_OPTIONS = [
  { value: 'all', label: C.filters.allStatuses },
  { value: 'active', label: C.status.active },
  { value: 'inactive', label: C.status.inactive },
]

const LEVEL_OPTIONS = [
  { value: 'all', label: C.filters.allLevels },
  { value: 'parent', label: C.level.parentsOnly },
  { value: 'child', label: C.level.childrenOnly },
]

export function CategoriesPage() {
  const vm = useCategoriesViewModel()
  const editing = vm.editor?.mode === 'edit' ? vm.editor.category : undefined
  const parentOptions = vm.categories
    .filter((item) => item.parentId === null && item.id !== editing?.id)
    .map((item) => ({ value: item.id, label: item.name }))
  const suggestedOrder = getSiblings(vm.categories, null).length + 1

  return (
    <>
      <PageHeader
        title={C.title}
        description={C.description}
        actions={
          <Button leftIcon={<Plus size={16} aria-hidden="true" />} onClick={vm.openCreate}>
            {C.add}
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
      {vm.actionErrorMessage && (
        <p role="alert" className={styles.error}>
          {vm.actionErrorMessage}
        </p>
      )}

      <section className={styles.panel} aria-label={C.title}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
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
            value={vm.status}
            onChange={(event) => vm.setStatus(event.target.value as typeof vm.status)}
            wrapperClassName={styles.select}
          />
          <Select
            label={C.filters.level}
            options={LEVEL_OPTIONS}
            value={vm.level}
            onChange={(event) => vm.setLevel(event.target.value as typeof vm.level)}
            wrapperClassName={styles.select}
          />
          {vm.filtersActive && (
            <Button variant="ghost" onClick={vm.clearFilters} leftIcon={<X size={14} aria-hidden="true" />}>
              {C.filters.clear}
            </Button>
          )}
        </div>
        <p className={styles.hint}>{C.reorderHint}</p>

        <CategoryTable
          rows={vm.rows}
          isLoading={vm.isLoading}
          errorMessage={vm.loadErrorMessage}
          onRetry={vm.retryList}
          filtersActive={vm.filtersActive}
          reorderEnabled={vm.reorderEnabled}
          edgeFlags={vm.edgeFlags}
          onMove={vm.moveByButton}
          onEdit={vm.openEdit}
          onDelete={vm.openDelete}
          draggedId={vm.draggedId}
          dnd={vm.dnd}
          busy={vm.isBusy}
        />
      </section>

      {vm.editor && (
        <CategoryFormModal
          key={editing?.id ?? 'new'}
          initial={editing}
          suggestedOrder={suggestedOrder}
          parentOptions={parentOptions}
          parentDisabled={vm.editingHasChildren}
          isSaving={vm.isSaving}
          saveError={vm.saveError}
          onClose={vm.closeEditor}
          onSubmit={(input: CategoryInput) => vm.save(input)}
        />
      )}

      <ConfirmDialog
        open={vm.pendingDelete !== null}
        onClose={vm.cancelDelete}
        onConfirm={vm.confirmDelete}
        title={C.deleteTitle}
        description={vm.pendingDelete ? C.deleteDescription(vm.pendingDelete.name) : ''}
        confirmLabel={STRINGS.products.selection.delete}
        tone="danger"
        isProcessing={vm.isBusy}
      />
    </>
  )
}

