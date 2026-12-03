import { ENDPOINTS } from '@/services/endpoints'
import { getRequest, postRequest } from '@/services/http/apiClient'
import type { ReviewService } from '@/features/reviews/services/reviewService'
import type { Question, Review } from '@/features/reviews/types'

// Ready for the FastAPI backend; inactive while mock services are enabled.
export const httpReviewService: ReviewService = {
  listReviews: (query) => getRequest<Review[]>(ENDPOINTS.reviews.list, { ...query }),
  moderateReview: (id, decision, note) =>
    postRequest<Review, { decision: string; note: string | null }>(ENDPOINTS.reviews.moderate(id), { decision, note }),
  listQuestions: (query) => getRequest<Question[]>(ENDPOINTS.reviews.questions, { ...query }),
  answerQuestion: (id, answer) => postRequest<Question, { answer: string }>(ENDPOINTS.reviews.answer(id), { answer }),
  moderateQuestion: (id, decision) =>
    postRequest<Question, { decision: string }>(ENDPOINTS.reviews.moderateQuestion(id), { decision }),
}
