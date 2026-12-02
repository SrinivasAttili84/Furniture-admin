import { useMemo, useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { STRINGS } from '@/constants/strings'
import { queryKeys } from '@/constants/queryKeys'
import { PAGE_SIZE, productEditPath } from '@/features/products/constants'
import type { ProductListSearch } from '@/features/products/schemas/productListSearchSchema'
import { useProductListFilters } from '@/features/products/hooks/useProductListFilters'
import { productService } from '@/features/products/services'
import type { ProductListQuery, ProductSummary } from '@/features/products/types'
import { buildProductsCsv, downloadCsv } from '@/features/products/utils/csv'
import { normalizeApiError } from '@/services/http/errors'

interface NavigationNotice {
  message?: string
}

export function useProductListViewModel() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const { filters, setFilters: applyFilters } = useProductListFilters()

  const filterQuery = useMemo(
    () => ({ search: filters.q, category: filters.category, status: filters.status, sort: filters.sort }),
    [filters.q, filters.category, filters.status, filters.sort],
  )
  const listQuery: ProductListQuery = { ...filterQuery, page: filters.page, pageSize: PAGE_SIZE }

  const list = useQuery({
    queryKey: queryKeys.products.list(listQuery),
    queryFn: () => productService.list(listQuery),
    placeholderData: keepPreviousData,
  })

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [notice, setNotice] = useState<string | null>(
    () => (location.state as NavigationNotice | null)?.message ?? null,
  )
  const [pendingDelete, setPendingDelete] = useState<ProductSummary | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  const items = list.data?.items ?? []
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds])
  const allSelected = items.length > 0 && items.every((item) => selectedSet.has(item.id))
  const someSelected = !allSelected && items.some((item) => selectedSet.has(item.id))

  const invalidateProducts = () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all })

  const bulkStatus = useMutation({
    mutationFn: ({ ids, isActive }: { ids: string[]; isActive: boolean }) =>
      productService.bulkSetActive(ids, isActive),
    onSuccess: (count, variables) => {
      setNotice(
        variables.isActive ? STRINGS.products.bulk.published(count) : STRINGS.products.bulk.unpublished(count),
      )
      setSelectedIds([])
      void invalidateProducts()
    },
  })

  const bulkRemove = useMutation({
    mutationFn: (ids: string[]) => productService.bulkRemove(ids),
    onSuccess: (count) => {
      setNotice(STRINGS.products.bulk.deleted(count))
      setSelectedIds([])
      setBulkDeleteOpen(false)
      void invalidateProducts()
    },
  })

  const removeOne = useMutation({
    mutationFn: (id: string) => productService.remove(id),
    onSuccess: (_result, id) => {
      setNotice(STRINGS.products.deleted)
      setSelectedIds((current) => current.filter((value) => value !== id))
      setPendingDelete(null)
      void invalidateProducts()
    },
  })

  const duplicate = useMutation({
    mutationFn: (id: string) => productService.duplicate(id),
    onSuccess: (product) => {
      setNotice(STRINGS.products.duplicated(product.name))
      void invalidateProducts()
    },
  })

  const exportCsv = useMutation({
    mutationFn: () => productService.listAll(filterQuery),
    onSuccess: (rows) => {
      downloadCsv(`furnilux-products-${new Date().toISOString().slice(0, 10)}.csv`, buildProductsCsv(rows))
      setNotice(STRINGS.products.exported(rows.length))
    },
  })

  const failedAction = [bulkStatus.error, bulkRemove.error, removeOne.error, duplicate.error, exportCsv.error].find(
    (error) => error != null,
  )

  const isBusy =
    bulkStatus.isPending || bulkRemove.isPending || removeOne.isPending || duplicate.isPending || exportCsv.isPending

  return {
    filters,
    setFilters: (patch: Partial<ProductListSearch>) => {
      setSelectedIds([])
      applyFilters(patch)
    },
    setPage: (page: number) => {
      setSelectedIds([])
      applyFilters({ page })
    },
    items,
    total: list.data?.total ?? 0,
    pageSize: PAGE_SIZE,
    isLoading: list.isPending,
    loadErrorMessage: list.error ? normalizeApiError(list.error).message : null,
    retryList: () => void list.refetch(),
    hasActiveFilters: filters.q !== '' || filters.category !== 'all' || filters.status !== 'all',

    selectedCount: selectedIds.length,
    isSelected: (id: string) => selectedSet.has(id),
    allSelected,
    someSelected,
    toggleOne: (id: string) =>
      setSelectedIds((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id])),
    toggleAll: () => setSelectedIds(allSelected ? [] : items.map((item) => item.id)),
    clearSelection: () => setSelectedIds([]),
    bulkPublish: (isActive: boolean) => bulkStatus.mutate({ ids: selectedIds, isActive }),
    openBulkDelete: () => setBulkDeleteOpen(true),
    closeBulkDelete: () => setBulkDeleteOpen(false),
    bulkDeleteOpen,
    confirmBulkDelete: () => bulkRemove.mutate(selectedIds),

    pendingDelete,
    openDelete: (item: ProductSummary) => setPendingDelete(item),
    cancelDelete: () => setPendingDelete(null),
    confirmDelete: () => {
      if (pendingDelete) removeOne.mutate(pendingDelete.id)
    },

    duplicateProduct: (id: string) => duplicate.mutate(id),
    editPath: productEditPath,
    exportProducts: () => exportCsv.mutate(),
    isExporting: exportCsv.isPending,

    notice,
    dismissNotice: () => setNotice(null),
    actionErrorMessage: failedAction ? normalizeApiError(failedAction).message : null,
    isBusy,
    openEdit: (id: string) => navigate(productEditPath(id)),
  }
}
