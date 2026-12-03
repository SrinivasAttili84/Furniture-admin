import { MessageSquare, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge/Badge'
import { Button } from '@/components/ui/button/Button'
import { DataTable, type DataTableColumn } from '@/components/ui/data-table/DataTable'
import type { PaginationProps } from '@/components/ui/pagination/Pagination'
import { STRINGS } from '@/constants/strings'
import { REVIEW_STATUS_TONE } from '@/features/reviews/components/ReviewTable'
import type { Question } from '@/features/reviews/types'
import { formatDateShort } from '@/lib/formatters'
import shared from '@/features/reviews/components/ReviewsShared.module.scss'

const RV = STRINGS.reviews

interface QuestionTableProps {
  rows: Question[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  filtersActive: boolean
  busy: boolean
  pagination: PaginationProps
  onAnswer: (question: Question) => void
  onReject: (question: Question) => void
}

export function QuestionTable({ rows, isLoading, errorMessage, onRetry, filtersActive, busy, pagination, onAnswer, onReject }: QuestionTableProps) {
  const columns: DataTableColumn<Question>[] = [
    {
      id: 'question',
      header: RV.columns.question,
      cell: (item) => (
        <div className={shared.cell}>
          <span className={shared.title}>{item.question}</span>
          <span className={shared.muted}>
            {item.productName} · {item.customerName}
          </span>
        </div>
      ),
    },
    {
      id: 'answer',
      header: RV.columns.answer,
      cell: (item) => <span className={shared.body}>{item.answer ?? RV.noAnswer}</span>,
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
          {item.status !== 'rejected' && (
            <Button variant="ghost" size="sm" aria-label={RV.answer(item.customerName)} leftIcon={<MessageSquare size={14} aria-hidden="true" />} disabled={busy} onClick={() => onAnswer(item)}>
              {RV.actions.answer}
            </Button>
          )}
          {item.status === 'pending' && (
            <Button variant="ghost" size="sm" aria-label={RV.reject(item.question)} leftIcon={<X size={14} aria-hidden="true" />} disabled={busy} onClick={() => onReject(item)}>
              {RV.actions.reject}
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <DataTable<Question>
      caption={RV.tabs.questions}
      columns={columns}
      rows={rows}
      getRowId={(item) => item.id}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
      emptyTitle={filtersActive ? RV.empty.filteredTitle : RV.empty.questionsTitle}
      emptyDescription={filtersActive ? RV.empty.filteredDescription : RV.empty.questionsDescription}
      pagination={pagination}
    />
  )
}
