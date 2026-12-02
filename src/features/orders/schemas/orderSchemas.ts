import { z } from 'zod'
import { STRINGS } from '@/constants/strings'
import { CANCEL_REASONS, CARRIERS, RETURN_REASONS } from '@/features/orders/types'

const V = STRINGS.orders.validation
const note = z.string().trim().max(300, V.note)

export const statusFormSchema = z.object({
  // Only moves without their own drawer. Ship and cancel have dedicated drawers.
  status: z.enum(['confirmed', 'processing', 'packed', 'delivered'], { error: V.required }),
  note,
})

export const shipFormSchema = z.object({
  carrier: z.enum(CARRIERS, { error: V.required }),
})

export const cancelFormSchema = z.object({
  reason: z.enum(CANCEL_REASONS, { error: V.required }),
  note,
})

export const returnFormSchema = z.object({
  reason: z.enum(RETURN_REASONS, { error: V.required }),
  note,
})

export type StatusFormValues = z.infer<typeof statusFormSchema>
export type ShipFormValues = z.infer<typeof shipFormSchema>
export type CancelFormValues = z.infer<typeof cancelFormSchema>
export type ReturnFormValues = z.infer<typeof returnFormSchema>
