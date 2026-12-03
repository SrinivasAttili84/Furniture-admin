import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog/ConfirmDialog'
import { Input } from '@/components/ui/input/Input'
import { PageHeader } from '@/components/ui/page-header/PageHeader'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import { QuestionTable } from '@/features/reviews/components/QuestionTable'
import { ReviewTable } from '@/features/reviews/components/ReviewTable'
import { TextActionModal } from '@/features/reviews/components/TextActionModal'
import { PAGE_SIZE, REVIEW_TABS, useReviewsViewModel, type ReviewTab } from '@/features/reviews/hooks/useReviewsViewModel'
import { answerSchema, rejectReasonSchema } from '@/features/reviews/schemas/reviewSchemas'
import type { ReviewStatusFilter } from '@/features/reviews/types'
import styles from './ReviewsPage.module.scss'

const RV = STRINGS.reviews

const STATUS_OPTIONS: { value: ReviewStatusFilter; label: string }[] = [
  { value: 'all', label: RV.filters.allStatuses },
  { value: 'pending', label: RV.status.pending },
  { value: 'approved', label: RV.status.approved },
  { value: 'rejected', label: RV.status.rejected },
]

const RATING_OPTIONS = [
  { value: 'all', label: RV.filters.allRatings },
  ...[5, 4, 3, 2, 1].map((rating) => ({ value: String(rating), label: RV.ratingOption(rating) })),
]

export function ReviewsPage() {
  const vm = useReviewsViewModel()
  const modal = vm.modal
  const productOptions = [{ value: 'all', label: RV.filters.allProducts }, ...vm.productOptions]

  return (
    <>
      <PageHeader title={RV.title} description={RV.description} />

      {vm.notice && (
        <div role="status" className={styles.notice}>
          <span>{vm.notice}</span>
          <button type="button" className={styles.noticeClose} onClick={vm.dismissNotice} aria-label={STRINGS.common.close}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {vm.actionError && (
        <p role="alert" className={styles.error}>
          {vm.actionError}
        </p>
      )}

      <div className={styles.kpis}>
        <Kpi label={RV.kpis.pending} value={String(vm.kpis.pending)} />
        <Kpi label={RV.kpis.average} value={vm.kpis.average} />
        <Kpi label={RV.kpis.published} value={String(vm.kpis.published)} />
      </div>

      <div className={styles.tabs} role="tablist" aria-label={RV.title}>
        {REVIEW_TABS.map((tab: ReviewTab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={vm.tab === tab}
            className={vm.tab === tab ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => vm.setTab(tab)}
          >
            {RV.tabs[tab]}
          </button>
        ))}
      </div>

      <section className={styles.panel} aria-label={RV.tabs[vm.tab]}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Input
              label={RV.search.label}
              type="search"
              placeholder={RV.search.placeholder}
              value={vm.search}
              leftIcon={<Search size={16} aria-hidden="true" />}
              onChange={(event) => vm.setSearch(event.target.value)}
            />
          </div>
          <Select
            label={RV.filters.status}
            options={STATUS_OPTIONS}
            value={vm.status}
            onChange={(event) => vm.setStatus(event.target.value as ReviewStatusFilter)}
            wrapperClassName={styles.select}
          />
          {vm.tab === 'reviews' && (
            <Select
              label={RV.filters.rating}
              options={RATING_OPTIONS}
              value={vm.rating === 'all' ? 'all' : String(vm.rating)}
              onChange={(event) => vm.setRating(event.target.value === 'all' ? 'all' : Number(event.target.value))}
              wrapperClassName={styles.select}
            />
          )}
          <Select
            label={RV.filters.product}
            options={productOptions}
            value={vm.productId}
            onChange={(event) => vm.setProductId(event.target.value)}
            wrapperClassName={styles.select}
          />
          {vm.filtersActive && (
            <Button variant="ghost" onClick={vm.clearFilters} leftIcon={<X size={14} aria-hidden="true" />}>
              {RV.filters.clear}
            </Button>
          )}
        </div>

        {vm.tab === 'reviews' ? (
          <ReviewTable
            rows={vm.pageReviews}
            isLoading={vm.isLoading}
            errorMessage={vm.errorMessage}
            onRetry={vm.retry}
            filtersActive={vm.filtersActive}
            busy={vm.busy}
            pagination={{ page: vm.page, pageSize: PAGE_SIZE, total: vm.total, onPageChange: vm.setPage }}
            onApprove={vm.approveReview}
            onReject={vm.openRejectReview}
          />
        ) : (
          <QuestionTable
            rows={vm.pageQuestions}
            isLoading={vm.isLoading}
            errorMessage={vm.errorMessage}
            onRetry={vm.retry}
            filtersActive={vm.filtersActive}
            busy={vm.busy}
            pagination={{ page: vm.page, pageSize: PAGE_SIZE, total: vm.total, onPageChange: vm.setPage }}
            onAnswer={vm.openAnswer}
            onReject={vm.openRejectQuestion}
          />
        )}
      </section>

      {modal?.kind === 'rejectReview' && (
        <TextActionModal
          title={RV.modal.rejectReviewTitle}
          label={RV.modal.reasonLabel}
          hint={RV.modal.reasonHint}
          submitLabel={RV.modal.confirmReject}
          schema={rejectReasonSchema}
          isSaving={vm.isSaving}
          error={vm.modalError}
          onClose={vm.closeModal}
          onSubmit={(text) => vm.rejectReview(modal.review.id, text === '' ? null : text)}
        />
      )}

      {modal?.kind === 'answer' && (
        <TextActionModal
          title={RV.modal.answerTitle}
          description={modal.question.question}
          label={RV.modal.answerLabel}
          hint={RV.modal.answerHint}
          submitLabel={RV.modal.save}
          schema={answerSchema}
          isSaving={vm.isSaving}
          error={vm.modalError}
          onClose={vm.closeModal}
          onSubmit={(text) => vm.answerQuestion(modal.question.id, text)}
        />
      )}

      <ConfirmDialog
        open={modal?.kind === 'rejectQuestion'}
        onClose={vm.closeModal}
        onConfirm={() => {
          if (modal?.kind === 'rejectQuestion') vm.rejectQuestion(modal.question.id)
        }}
        title={RV.modal.rejectQuestionTitle}
        description={RV.modal.rejectQuestionDescription}
        confirmLabel={RV.modal.confirmReject}
        tone="danger"
        isProcessing={vm.busy}
      />
    </>
  )
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.kpi}>
      <span className={styles.kpiLabel}>{label}</span>
      <span className={styles.kpiValue}>{value}</span>
    </div>
  )
}
