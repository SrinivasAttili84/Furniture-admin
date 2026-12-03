import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { STRINGS } from '@/constants/strings'
import { queryKeys } from '@/constants/queryKeys'
import { productService } from '@/features/products/services'
import { reviewService } from '@/features/reviews/services'
import type { Question, QuestionQuery, Review, ReviewQuery, ReviewStatusFilter } from '@/features/reviews/types'
import { normalizeApiError } from '@/services/http/errors'

const RV = STRINGS.reviews
export const REVIEW_TABS = ['reviews', 'questions'] as const
export type ReviewTab = (typeof REVIEW_TABS)[number]
export const PAGE_SIZE = 10

export type ModalState =
  | { kind: 'rejectReview'; review: Review }
  | { kind: 'rejectQuestion'; question: Question }
  | { kind: 'answer'; question: Question }
  | null

export function useReviewsViewModel() {
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab') ?? ''
  const tab: ReviewTab = (REVIEW_TABS as readonly string[]).includes(tabParam) ? (tabParam as ReviewTab) : 'reviews'

  const [status, setStatus] = useState<ReviewStatusFilter>('all')
  const [rating, setRating] = useState<number | 'all'>('all')
  const [productId, setProductId] = useState<string | 'all'>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState<string | null>(null)
  const [modal, setModal] = useState<ModalState>(null)

  const setTab = (next: ReviewTab) => {
    setPage(1)
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        params.set('tab', next)
        return params
      },
      { replace: true },
    )
  }


  const updateFilter = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value)
    setPage(1)
  }

  const reviewQuery: ReviewQuery = { status, rating, productId, search }
  const questionQuery: QuestionQuery = { status, productId, search }
  const filtersActive = status !== 'all' || rating !== 'all' || productId !== 'all' || search.trim() !== ''
  const clearFilters = () => {
    setStatus('all')
    setRating('all')
    setProductId('all')
    setSearch('')
    setPage(1)
  }

  const reviewsQuery = useQuery({
    queryKey: queryKeys.reviews.list(reviewQuery),
    queryFn: () => reviewService.listReviews(reviewQuery),
    placeholderData: keepPreviousData,
    enabled: tab === 'reviews',
  })
  const questionsQuery = useQuery({
    queryKey: queryKeys.reviews.questions(questionQuery),
    queryFn: () => reviewService.listQuestions(questionQuery),
    placeholderData: keepPreviousData,
    enabled: tab === 'questions',
  })
  // Unfiltered reviews feed the KPI tiles, so they never move with table filters.
  const summaryQuery = useQuery({
    queryKey: queryKeys.reviews.list({ status: 'all', rating: 'all', productId: 'all', search: '' }),
    queryFn: () => reviewService.listReviews({ status: 'all', rating: 'all', productId: 'all', search: '' }),
  })
  const productsQuery = useQuery({
    queryKey: queryKeys.products.list({ search: '', category: 'all', status: 'all', sort: 'name-asc', page: 1, pageSize: 200 }),
    queryFn: () => productService.list({ search: '', category: 'all', status: 'all', sort: 'name-asc', page: 1, pageSize: 200 }),
  })

  const allReviews: Review[] = useMemo(() => reviewsQuery.data ?? [], [reviewsQuery.data])
  const allQuestions: Question[] = useMemo(() => questionsQuery.data ?? [], [questionsQuery.data])
  const summary: Review[] = useMemo(() => summaryQuery.data ?? [], [summaryQuery.data])
  const productOptions = useMemo(
    () => (productsQuery.data?.items ?? []).map((product) => ({ value: product.id, label: product.name })),
    [productsQuery.data],
  )

  const total = tab === 'reviews' ? allReviews.length : allQuestions.length
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const pageReviews = useMemo(() => allReviews.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE), [allReviews, safePage])
  const pageQuestions = useMemo(() => allQuestions.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE), [allQuestions, safePage])

  const kpis = useMemo(() => {
    const approved = summary.filter((item) => item.status === 'approved')
    const average = approved.length ? approved.reduce((sum, item) => sum + item.rating, 0) / approved.length : 0
    return {
      pending: summary.filter((item) => item.status === 'pending').length,
      average: average.toFixed(1),
      published: approved.length,
    }
  }, [summary])

  const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.reviews.all })
  const errorOf = (error: unknown) => (error ? normalizeApiError(error).message : null)

  const moderateReviewMutation = useMutation({
    mutationFn: (input: { id: string; decision: 'approved' | 'rejected'; note: string | null }) =>
      reviewService.moderateReview(input.id, input.decision, input.note),
    onSuccess: async (_review, input) => {
      await invalidate()
      setModal(null)
      setNotice(input.decision === 'approved' ? RV.notices.approved : RV.notices.rejected)
    },
  })
  const answerMutation = useMutation({
    mutationFn: (input: { id: string; answer: string }) => reviewService.answerQuestion(input.id, input.answer),
    onSuccess: async () => {
      await invalidate()
      setModal(null)
      setNotice(RV.notices.answered)
    },
  })
  const moderateQuestionMutation = useMutation({
    mutationFn: (id: string) => reviewService.moderateQuestion(id, 'rejected'),
    onSuccess: async () => {
      await invalidate()
      setModal(null)
      setNotice(RV.notices.questionRejected)
    },
  })

  const busy = moderateReviewMutation.isPending || answerMutation.isPending || moderateQuestionMutation.isPending

  return {
    tab,
    setTab,
    status,
    setStatus: updateFilter(setStatus),
    rating,
    setRating: updateFilter(setRating),
    productId,
    setProductId: updateFilter(setProductId),
    search,
    setSearch: updateFilter(setSearch),
    filtersActive,
    clearFilters,
    productOptions,
    page: safePage,
    pageCount,
    setPage,
    total,
    pageReviews,
    pageQuestions,
    isLoading: tab === 'reviews' ? reviewsQuery.isPending : questionsQuery.isPending,
    errorMessage: errorOf(tab === 'reviews' ? reviewsQuery.error : questionsQuery.error),
    retry: () => (tab === 'reviews' ? reviewsQuery.refetch() : questionsQuery.refetch()),
    kpis,
    notice,
    dismissNotice: () => setNotice(null),
    busy,
    actionError: errorOf(moderateReviewMutation.error ?? answerMutation.error ?? moderateQuestionMutation.error),
    modal,
    closeModal: () => setModal(null),
    openRejectReview: (review: Review) => setModal({ kind: 'rejectReview', review }),
    openRejectQuestion: (question: Question) => setModal({ kind: 'rejectQuestion', question }),
    openAnswer: (question: Question) => setModal({ kind: 'answer', question }),
    approveReview: (review: Review) => moderateReviewMutation.mutate({ id: review.id, decision: 'approved', note: null }),
    rejectReview: (id: string, note: string | null) => moderateReviewMutation.mutate({ id, decision: 'rejected', note }),
    answerQuestion: (id: string, answer: string) => answerMutation.mutate({ id, answer }),
    rejectQuestion: (id: string) => moderateQuestionMutation.mutate(id),
    isSaving: moderateReviewMutation.isPending || answerMutation.isPending,
    modalError: errorOf(moderateReviewMutation.error ?? answerMutation.error),
  }
}
