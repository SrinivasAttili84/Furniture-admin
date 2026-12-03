import { STRINGS } from '@/constants/strings'
import type { ModerationDecision, ReviewService } from '@/features/reviews/services/reviewService'
import { createSeedQuestions, createSeedReviews } from '@/features/reviews/services/mock/mockReviewData'
import type { Question, QuestionQuery, Review, ReviewQuery } from '@/features/reviews/types'
import { mockApiError } from '@/services/mock/mockApiError'
import { simulateLatency } from '@/services/mock/simulateLatency'

const E = STRINGS.reviews.errors

let reviewRecords: Review[] | null = null
let questionRecords: Question[] | null = null
const reviews = (): Review[] => {
  reviewRecords ??= createSeedReviews()
  return reviewRecords
}
const questions = (): Question[] => {
  questionRecords ??= createSeedQuestions()
  return questionRecords
}

const nowIso = (): string => new Date().toISOString()

function matchesSearch(term: string, fields: string[]): boolean {
  const needle = term.trim().toLowerCase()
  if (!needle) return true
  return fields.some((field) => field.toLowerCase().includes(needle))
}

export const mockReviewService: ReviewService = {
  async listReviews(query: ReviewQuery) {
    await simulateLatency(300)
    return structuredClone(
      reviews()
        .filter((item) => query.status === 'all' || item.status === query.status)
        .filter((item) => query.rating === 'all' || item.rating === query.rating)
        .filter((item) => query.productId === 'all' || item.productId === query.productId)
        .filter((item) => matchesSearch(query.search, [item.productName, item.customerName, item.title, item.body]))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    )
  },

  async moderateReview(id: string, decision: ModerationDecision, note: string | null) {
    await simulateLatency(400)
    const review = reviews().find((item) => item.id === id)
    if (!review) throw mockApiError(404, E.notFound)
    review.status = decision
    review.moderationNote = decision === 'rejected' ? note : null
    review.moderatedAt = nowIso()
    return structuredClone(review)
  },

  async listQuestions(query: QuestionQuery) {
    await simulateLatency(300)
    return structuredClone(
      questions()
        .filter((item) => query.status === 'all' || item.status === query.status)
        .filter((item) => query.productId === 'all' || item.productId === query.productId)
        .filter((item) => matchesSearch(query.search, [item.productName, item.customerName, item.question, item.answer ?? '']))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    )
  },

  async answerQuestion(id: string, answer: string) {
    await simulateLatency(400)
    const item = questions().find((entry) => entry.id === id)
    if (!item) throw mockApiError(404, E.notFound)
    // Publishing an answer makes the question visible on the product page.
    item.answer = answer.trim()
    item.status = 'approved'
    item.answeredAt = nowIso()
    return structuredClone(item)
  },

  async moderateQuestion(id: string, decision: ModerationDecision) {
    await simulateLatency(400)
    const item = questions().find((entry) => entry.id === id)
    if (!item) throw mockApiError(404, E.notFound)
    item.status = decision
    return structuredClone(item)
  },
}
