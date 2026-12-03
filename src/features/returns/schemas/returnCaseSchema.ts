import { z } from 'zod'
import { STRINGS } from '@/constants/strings'
import { DAMAGE_REASONS, REPLACEMENT_REASONS } from '@/features/returns/types'

const V = STRINGS.returns.validation

export const returnCaseFormSchema = z
  .object({
    orderId: z.string().min(1, V.order),
    type: z.enum(['replacement', 'damage'], { error: V.type }),
    reason: z.string().min(1, V.reason),
    note: z.string().trim().max(300, V.note),
  })
  .superRefine((value, ctx) => {
    const allowed: readonly string[] = value.type === 'damage' ? DAMAGE_REASONS : REPLACEMENT_REASONS
    if (!allowed.includes(value.reason)) {
      ctx.addIssue({ code: 'custom', path: ['reason'], message: V.reasonForType })
    }
  })

export type ReturnCaseFormValues = z.input<typeof returnCaseFormSchema>
