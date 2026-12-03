import { z } from 'zod'
import { STRINGS } from '@/constants/strings'

const V = STRINGS.reviews.validation

export const rejectReasonSchema = z.object({
  text: z.string().trim().max(300, V.reason),
})

export const answerSchema = z.object({
  text: z.string().trim().min(5, V.answerLength).max(500, V.answerLength),
})

export type TextFormValues = { text: string }
