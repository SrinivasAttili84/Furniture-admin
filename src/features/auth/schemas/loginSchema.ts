import { z } from 'zod'
import { STRINGS } from '@/constants/strings'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, STRINGS.validation.emailRequired)
    .email(STRINGS.validation.emailInvalid),
  password: z
    .string()
    .min(1, STRINGS.validation.passwordRequired)
    .min(8, STRINGS.validation.passwordMin),
  rememberMe: z.boolean(),
})

export type LoginFormValues = z.infer<typeof loginSchema>
