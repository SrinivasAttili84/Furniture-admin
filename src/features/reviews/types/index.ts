export const REVIEW_STATUSES = ['pending', 'approved', 'rejected'] as const
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]
export type ReviewStatusFilter = ReviewStatus | 'all'

export interface Review {
  id: string
  productId: string
  productName: string
  customerId: string
  customerName: string
  rating: number
  title: string
  body: string
  status: ReviewStatus
  /** Shown to the customer when the review is rejected. */
  moderationNote: string | null
  createdAt: string
  moderatedAt: string | null
}

export interface Question {
  id: string
  productId: string
  productName: string
  customerName: string
  question: string
  answer: string | null
  status: ReviewStatus
  createdAt: string
  answeredAt: string | null
}

export interface ReviewQuery {
  status: ReviewStatusFilter
  rating: number | 'all'
  productId: string | 'all'
  search: string
}

export interface QuestionQuery {
  status: ReviewStatusFilter
  productId: string | 'all'
  search: string
}
