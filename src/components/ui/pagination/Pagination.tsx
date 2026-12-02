import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { STRINGS } from '@/constants/strings'
import { cn } from '@/lib/cn'
import styles from './Pagination.module.scss'

export interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(Math.max(page, 1), totalPages)
  const from = total === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const to = Math.min(currentPage * pageSize, total)

  const windowStart = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const windowEnd = Math.min(totalPages, windowStart + 4)
  const pages = Array.from({ length: windowEnd - windowStart + 1 }, (_, index) => windowStart + index)

  return (
    <div className={styles.footer}>
      <p className={styles.summary}>{STRINGS.pagination.summary(from, to, total)}</p>
      <nav aria-label={STRINGS.pagination.navLabel} className={styles.controls}>
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          leftIcon={<ChevronLeft size={16} aria-hidden="true" />}
        >
          {STRINGS.common.previous}
        </Button>
        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            className={cn(styles.pageButton, pageNumber === currentPage && styles.active)}
            aria-label={STRINGS.pagination.pageLabel(pageNumber)}
            aria-current={pageNumber === currentPage ? 'page' : undefined}
            onClick={() => onPageChange(pageNumber)}
          >
            {pageNumber}
          </button>
        ))}
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          rightIcon={<ChevronRight size={16} aria-hidden="true" />}
        >
          {STRINGS.common.next}
        </Button>
      </nav>
    </div>
  )
}
