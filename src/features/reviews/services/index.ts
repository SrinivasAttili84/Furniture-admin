import { env } from '@/config/env'
import type { ReviewService } from '@/features/reviews/services/reviewService'
import { httpReviewService } from '@/features/reviews/services/httpReviewService'
import { mockReviewService } from '@/features/reviews/services/mock/mockReviewService'

export const reviewService: ReviewService = env.useMockServices ? mockReviewService : httpReviewService
