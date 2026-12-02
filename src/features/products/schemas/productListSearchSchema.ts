import { z } from 'zod'
import { PRODUCT_CATEGORIES, SORT_KEYS } from '@/features/products/types'

// Listing filters live in the URL. Invalid values fall back to defaults instead of failing.
export const productListSearchSchema = z.object({
  q: z.string().trim().max(100).catch(''),
  category: z.enum(['all', ...PRODUCT_CATEGORIES] as const).catch('all'),
  status: z.enum(['all', 'published', 'unpublished'] as const).catch('all'),
  sort: z.enum(SORT_KEYS).catch('newest'),
  page: z.coerce.number().int().min(1).catch(1),
})

export type ProductListSearch = z.infer<typeof productListSearchSchema>
