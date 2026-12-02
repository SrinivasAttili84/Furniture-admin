import { z } from 'zod'
import { STRINGS } from '@/constants/strings'
import { TICKET_CHANNELS, TICKET_STATUSES } from '@/features/customers/types'

const V = STRINGS.customers.validation
const phone = z.string().trim().min(7, V.phone).max(20, V.phone)

export const addressFormSchema = z.object({
  label: z.string().trim().min(1, V.required).max(30, V.required),
  name: z.string().trim().min(2, V.required).max(80),
  phone,
  line1: z.string().trim().min(5, V.required).max(120),
  line2: z.string().trim().max(120),
  city: z.string().trim().min(2, V.required).max(60),
  state: z.string().trim().min(2, V.required).max(60),
  postcode: z.string().trim().regex(/^[0-9]{6}$/, V.postcode),
  isDefault: z.boolean(),
})

export const ticketFormSchema = z.object({
  subject: z.string().trim().min(5, V.subject).max(120, V.subject),
  channel: z.enum(TICKET_CHANNELS, { error: V.required }),
  status: z.enum(TICKET_STATUSES, { error: V.required }),
  relatedOrderNumber: z.string().trim().max(20),
  summary: z.string().trim().min(1, V.required).max(500, V.message),
})

export type AddressFormValues = z.infer<typeof addressFormSchema>
export type TicketFormValues = z.infer<typeof ticketFormSchema>
