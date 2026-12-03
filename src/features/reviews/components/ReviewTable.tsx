import { Check, X } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/badge/Badge'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import { STRINGS } from '@/constants/strings'
import { StarRating } from '@/features/reviews/components/StarRating'
import type { Review, ReviewStatus } from '@/features/reviews/types'
import { formatDateShort } from '@/lib/formatters'
import shared from '@/features/reviews/components/ReviewsShared.module.scss'
import type { PaginationProps } from '@/components/ui/pagination/Pagination'

const RV = STRINGS.reviews
export const REVIEW_STATUS_TONE: Record<ReviewStatus, BadgeTone> = { pending: 'pending', approved: 'success', rejected: 'danger' }

interface ReviewTableProps {
  rows: Review[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  filtersActive: boolean
  busy: boolean
  pagination: PaginationProps
  onApprove: (review: Review) => void
  onReject: (review: Review) => void
}

export function ReviewTable({ rows, isLoading, errorMessage, onRetry, filtersActive, busy, pagination, onApprove, onReject }: ReviewTableProps) {
  const columns: DataTableColumn<Review>[] = [
    { id: 'product', header: RV.columns.product, cell: (item) => <span className={shared.title}>{item.productName}</span> },
    { id: 'customer', header: RV.columns.customer, cell: (item) => item.customerName },
    { id: 'rating', header: RV.columns.rating, cell: (item) => <StarRating rating={item.rating} /> },
    {
      id: 'review',
      header: RV.columns.review,
      cell: (item) => (
        <div className={shared.cell}>
          <span className={shared.title}>{item.title}</span>
          <span className={shared.body}>{item.body}</span>
          {item.moderationNote && <span className={shared.muted}>{item.moderationNote}</span>}
        </div>
      ),
    },
    {
      id: 'status',
      header: RV.columns.status,
      cell: (item) => <Badge tone={REVIEW_STATUS_TONE[item.status]} dot>{RV.status[item.status]}</Badge>,
    },
    { id: 'date', header: RV.columns.date, cell: (item) => <span className={shared.muted}>{formatDateShort(item.createdAt)}</span> },
    {
      id: 'actions',
      header: RV.columns.actions,
      align: 'end',
      width: '200px',
      cell: (item) => (
        <div className={shared.actions}>
          {item.status !== 'approved' && (
            <Button variant="ghost" size="sm" aria-label={RV.approve(item.productName)} leftIcon={<Check size={14} aria-hidden="true" />} disabled={busy} onClick={() => onApprove(item)}>
              {RV.actions.approve}
            </Button>
          )}
          {item.status !== 'rejected' && (
            <Button variant="ghost" size="sm" aria-label={RV.reject(item.productName)} leftIcon={<X size={14} aria-hidden="true" />} disabled={busy} onClick={() => onReject(item)}>
              {RV.actions.reject}
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <DataTable<Review>
      caption={RV.tabs.reviews}
      columns={columns}
      rows={rows}
      getRowId={(item) => item.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={filtersActive ? RV.empty.filteredTitle : RV.empty.reviewsTitle}
      emptyDescription={filtersActive ? RV.empty.filteredDescription : RV.empty.reviewsDescription}
      pagination={pagination}
    />
  )
}
