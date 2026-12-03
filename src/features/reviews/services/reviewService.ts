import type { Question, QuestionQuery, Review, ReviewQuery, ReviewStatus } from '@/features/reviews/types'

export type ModerationDecision = Exclude<ReviewStatus, 'pending'>

export interface ReviewService {
  listReviews(query: ReviewQuery): Promise<Review[]>
  moderateReview(id: string, decision: ModerationDecision, note: string | null): Promise<Review>
  listQuestions(query: QuestionQuery): Promise<Question[]>
  answerQuestion(id: string, answer: string): Promise<Question>
  moderateQuestion(id: string, decision: ModerationDecision): Promise<Question>
}
