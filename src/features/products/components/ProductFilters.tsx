import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Input } from '@/components/ui/input/Input'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import type { ProductListSearch } from '@/features/products/schemas/productListSearchSchema'
import { PRODUCT_CATEGORIES, SORT_KEYS } from '@/features/products/types'
import styles from './ProductFilters.module.scss'

interface ProductFiltersProps {
  filters: ProductListSearch
  hasActiveFilters: boolean
  onChange: (patch: Partial<ProductListSearch>) => void
}

const CATEGORY_OPTIONS = [
  { value: 'all', label: STRINGS.products.filters.allCategories },
  ...PRODUCT_CATEGORIES.map((category) => ({ value: category, label: category })),
]

const STATUS_OPTIONS = [
  { value: 'all', label: STRINGS.products.filters.allStatuses },
  { value: 'published', label: STRINGS.products.publication.published },
  { value: 'unpublished', label: STRINGS.products.publication.unpublished },
]

const SORT_OPTIONS = SORT_KEYS.map((key) => ({ value: key, label: STRINGS.products.sort[key] }))

export function ProductFilters({ filters, hasActiveFilters, onChange }: ProductFiltersProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.search}>
        <Input
          label={STRINGS.products.search.label}
          type="search"
          placeholder={STRINGS.products.search.placeholder}
          value={filters.q}
          leftIcon={<Search size={16} aria-hidden="true" />}
          onChange={(event) => onChange({ q: event.target.value })}
        />
      </div>
      <Select
        label={STRINGS.products.filters.category}
        options={CATEGORY_OPTIONS}
        value={filters.category}
        onChange={(event) => onChange({ category: event.target.value as ProductListSearch['category'] })}
        wrapperClassName={styles.select}
      />
      <Select
        label={STRINGS.products.filters.status}
        options={STATUS_OPTIONS}
        value={filters.status}
        onChange={(event) => onChange({ status: event.target.value as ProductListSearch['status'] })}
        wrapperClassName={styles.select}
      />
      <Select
        label={STRINGS.products.filters.sort}
        options={SORT_OPTIONS}
        value={filters.sort}
        onChange={(event) => onChange({ sort: event.target.value as ProductListSearch['sort'] })}
        wrapperClassName={styles.select}
      />
      {hasActiveFilters && (
        <Button
          variant="ghost"
          onClick={() => onChange({ q: '', category: 'all', status: 'all' })}
          leftIcon={<X size={14} aria-hidden="true" />}
        >
          {STRINGS.products.filters.clear}
        </Button>
      )}
    </div>
  )
}
