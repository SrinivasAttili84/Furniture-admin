import { z } from 'zod'
import { STRINGS } from '@/constants/strings'

const V = STRINGS.categories.validation

// Form values use '' for "no parent" and "no image" because native selects and file inputs cannot hold null.
export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, V.nameMin).max(80, V.nameMax),
  description: z.string().trim().max(300, V.descriptionMax),
  imageUrl: z.string(),
  parentId: z.string(),
  displayOrder: z
    .number({ error: V.order })
    .int(V.order)
    .min(1, V.order)
    .max(999, V.order),
  isActive: z.boolean(),
})

export type CategoryFormValues = z.infer<typeof categoryFormSchema>
