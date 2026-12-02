import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import {
  productListSearchSchema,
  type ProductListSearch,
} from '@/features/products/schemas/productListSearchSchema'

// Listing filters and page live in the URL, so a filtered view can be shared and back works.
export function useProductListFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => productListSearchSchema.parse(Object.fromEntries(params)), [params])

  const setFilters = useCallback(
    (patch: Partial<ProductListSearch>) => {
      // Any change other than an explicit page change returns to page 1.
      const merged: ProductListSearch = { ...filters, page: 1, ...patch }
      const next = new URLSearchParams()
      if (merged.q) next.set('q', merged.q)
      if (merged.category !== 'all') next.set('category', merged.category)
      if (merged.status !== 'all') next.set('status', merged.status)
      if (merged.sort !== 'newest') next.set('sort', merged.sort)
      if (merged.page > 1) next.set('page', String(merged.page))
      setParams(next, { replace: true })
    },
    [filters, setParams],
  )

  return { filters, setFilters }
}
