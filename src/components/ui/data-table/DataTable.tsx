import type { ReactNode } from 'react'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { ErrorState } from '@/components/ui/feedback/ErrorState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { Pagination, type PaginationProps } from '@/components/ui/pagination/Pagination'
import { cn } from '@/lib/cn'
import styles from './DataTable.module.scss'

export interface DataTableColumn<T> {
  id: string
  header: string
  cell: (row: T) => ReactNode
  align?: 'start' | 'center' | 'end'
  width?: string
}

export interface DataTableProps<T> {
  caption: string
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowId: (row: T) => string
  isLoading?: boolean
  loadingRows?: number
  errorMessage?: string | null
  onRetry?: () => void
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: ReactNode
  emptyAction?: ReactNode
  pagination?: PaginationProps
  embedded?: boolean
}

// Presentational table. Data, loading and error state are supplied by a view-model.
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowId,
  isLoading = false,
  loadingRows = 5,
  errorMessage,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  emptyAction,
  pagination,
  embedded = false,
}: DataTableProps<T>) {
  if (errorMessage) {
    return (
      <div className={cn(styles.wrapper, embedded && styles.embedded)}>
        <ErrorState description={errorMessage} onRetry={onRetry} />
      </div>
    )
  }

  const showEmpty = !isLoading && rows.length === 0

  return (
    <div className={cn(styles.wrapper, embedded && styles.embedded)} aria-busy={isLoading || undefined}>
      {showEmpty ? (
        <EmptyState title={emptyTitle} description={emptyDescription} icon={emptyIcon} action={emptyAction} />
      ) : (
        <div className={styles.scroll}>
          <table className={styles.table}>
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.id}
                    scope="col"
                    className={cn(styles.th, styles[column.align ?? 'start'])}
                    style={{ width: column.width }}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: loadingRows }, (_, rowIndex) => (
                    <tr key={`loading-${rowIndex}`} className={styles.tr}>
                      {columns.map((column) => (
                        <td key={column.id} className={styles.td}>
                          <Skeleton height={14} width="70%" />
                        </td>
                      ))}
                    </tr>
                  ))
                : rows.map((row) => (
                    <tr key={getRowId(row)} className={styles.tr}>
                      {columns.map((column) => (
                        <td key={column.id} className={cn(styles.td, styles[column.align ?? 'start'])}>
                          {column.cell(row)}
                        </td>
                      ))}
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}
      {pagination && pagination.total > 0 && <Pagination {...pagination} />}
    </div>
  )
}
