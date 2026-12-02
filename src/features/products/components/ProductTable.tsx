import { Copy, Pencil, Star, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Checkbox } from '@/components/ui/checkbox/Checkbox'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { ErrorState } from '@/components/ui/feedback/ErrorState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { Pagination } from '@/components/ui/pagination/Pagination'
import { STRINGS } from '@/constants/strings'
import { PublicationBadge, StockBadge } from '@/features/products/components/ProductBadges'
import { ProductThumbnail } from '@/features/products/components/ProductThumbnail'
import type { ProductSummary } from '@/features/products/types'
import { formatCurrencyINR, formatDateShort } from '@/lib/formatters'
import styles from './ProductTable.module.scss'

interface ProductTableProps {
  items: ProductSummary[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  hasActiveFilters: boolean
  allSelected: boolean
  someSelected: boolean
  isSelected: (id: string) => boolean
  onToggleOne: (id: string) => void
  onToggleAll: () => void
  onEdit: (id: string) => void
  onDuplicate: (id: string) => void
  onDelete: (item: ProductSummary) => void
  busy: boolean
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

const COLUMN_COUNT = 12

export function ProductTable(props: ProductTableProps) {
  const { items, isLoading, errorMessage, onRetry, hasActiveFilters, busy } = props

  if (errorMessage && items.length === 0) {
    return <ErrorState title={STRINGS.products.errors.load} description={errorMessage} onRetry={onRetry} />
  }

  return (
    <div className={styles.wrapper} aria-busy={isLoading || undefined}>
      <div className={styles.scroller}>
        <table className={styles.table}>
          <caption className="sr-only">{STRINGS.products.title}</caption>
          <thead>
            <tr>
              <th scope="col" className={styles.checkCell}>
                <Checkbox
                  aria-label={STRINGS.products.selection.selectAll}
                  checked={props.allSelected}
                  indeterminate={props.someSelected}
                  onChange={props.onToggleAll}
                  disabled={items.length === 0}
                />
              </th>
              <th scope="col">{STRINGS.products.columns.image}</th>
              <th scope="col">{STRINGS.products.columns.name}</th>
              <th scope="col">{STRINGS.products.columns.sku}</th>
              <th scope="col">{STRINGS.products.columns.category}</th>
              <th scope="col" className={styles.num}>{STRINGS.products.columns.sellingPrice}</th>
              <th scope="col" className={styles.num}>{STRINGS.products.columns.originalPrice}</th>
              <th scope="col">{STRINGS.products.columns.stock}</th>
              <th scope="col">{STRINGS.products.columns.publication}</th>
              <th scope="col">{STRINGS.products.columns.featured}</th>
              <th scope="col">{STRINGS.products.columns.createdAt}</th>
              <th scope="col" className={styles.actionsCell}>{STRINGS.products.columns.actions}</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && items.length === 0 &&
              Array.from({ length: 5 }, (_, index) => (
                <tr key={index}>
                  <td colSpan={COLUMN_COUNT}>
                    <Skeleton height={44} />
                  </td>
                </tr>
              ))}
            {!isLoading &&
              items.map((item) => {
                const selected = props.isSelected(item.id)
                return (
                  <tr key={item.id} className={selected ? styles.rowSelected : undefined}>
                    <td className={styles.checkCell}>
                      <Checkbox
                        aria-label={STRINGS.products.selection.selectRow(item.name)}
                        checked={selected}
                        onChange={() => props.onToggleOne(item.id)}
                      />
                    </td>
                    <td>
                      <ProductThumbnail src={item.thumbnail} name={item.name} imageCount={item.imageCount} />
                    </td>
                    <td>
                      <span className={styles.name}>{item.name}</span>
                      <span className={styles.sub}>{item.subcategory}</span>
                    </td>
                    <td className={styles.mono}>{item.sku}</td>
                    <td>{item.category}</td>
                    <td className={styles.num}>{formatCurrencyINR(item.sellingPrice)}</td>
                    <td className={styles.numMuted}>{formatCurrencyINR(item.originalPrice)}</td>
                    <td>
                      <StockBadge stock={item.stockQuantity} />
                    </td>
                    <td>
                      <PublicationBadge isActive={item.isActive} />
                    </td>
                    <td>
                      {item.isFeatured ? (
                        <span className={styles.featured}>
                          <Star size={14} aria-hidden="true" fill="currentColor" />
                          {STRINGS.products.featured}
                        </span>
                      ) : (
                        <span className={styles.muted}>{STRINGS.products.notFeatured}</span>
                      )}
                    </td>
                    <td className={styles.muted}>
                      <time dateTime={item.createdAt}>{formatDateShort(item.createdAt)}</time>
                    </td>
                    <td className={styles.actionsCell}>
                      <div className={styles.actions}>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`${STRINGS.products.rowActions.edit}: ${item.name}`}
                          onClick={() => props.onEdit(item.id)}
                          disabled={busy}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`${STRINGS.products.rowActions.duplicate}: ${item.name}`}
                          onClick={() => props.onDuplicate(item.id)}
                          disabled={busy}
                        >
                          <Copy size={15} aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`${STRINGS.products.rowActions.delete}: ${item.name}`}
                          onClick={() => props.onDelete(item)}
                          disabled={busy}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>

      {!isLoading && items.length === 0 && (
        <EmptyState
          title={hasActiveFilters ? STRINGS.products.empty.filteredTitle : STRINGS.products.empty.allTitle}
          description={hasActiveFilters ? STRINGS.products.empty.filteredDescription : STRINGS.products.empty.allDescription}
        />
      )}

      {props.total > 0 && (
        <Pagination page={props.page} pageSize={props.pageSize} total={props.total} onPageChange={props.onPageChange} />
      )}
    </div>
  )
}
