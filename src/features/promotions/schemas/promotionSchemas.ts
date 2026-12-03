import { z } from 'zod'
import { STRINGS } from '@/constants/strings'
import { PRODUCT_CATEGORIES } from '@/features/products/types'
import { FESTIVAL_PRESETS } from '@/features/promotions/types'

const V = STRINGS.promotions.validation
const DATE = /^\d{4}-\d{2}-\d{2}$/
// Optional whole-number limits are text in the form so an empty field can mean "unlimited".
const optionalLimit = z
  .string()
  .refine((value) => value === '' || (/^\d+$/.test(value) && Number(value) > 0), { message: V.limit })

export const couponFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(4, V.codeLength)
      .max(20, V.codeLength)
      .regex(/^[A-Za-z0-9]+$/, V.codeChars),
    description: z.string().trim().max(160, V.description),
    discountType: z.enum(['percentage', 'fixed']),
    discountValue: z.number({ error: V.value }).gt(0, V.value),
    minOrderValue: z.number({ error: V.minOrder }).min(0, V.minOrder),
    scope: z.enum(['all', 'products', 'categories']),
    productIds: z.array(z.string()),
    categories: z.array(z.enum(PRODUCT_CATEGORIES)),
    totalUsageLimit: optionalLimit,
    perCustomerLimit: optionalLimit,
    startsOn: z.string().regex(DATE, V.dateFormat),
    expiresOn: z.string().regex(DATE, V.dateFormat),
    campaignId: z.string(),
    isEnabled: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.discountType === 'percentage' && value.discountValue > 100) {
      ctx.addIssue({ code: 'custom', path: ['discountValue'], message: V.percentMax })
    }
    if (value.expiresOn < value.startsOn) {
      ctx.addIssue({ code: 'custom', path: ['expiresOn'], message: V.dateOrder })
    }
    if (value.scope === 'products' && value.productIds.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['productIds'], message: V.productsRequired })
    }
    if (value.scope === 'categories' && value.categories.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['categories'], message: V.categoriesRequired })
    }
  })

export type CouponFormValues = z.input<typeof couponFormSchema>

export const campaignFormSchema = z
  .object({
    name: z.string().trim().min(3, V.nameLength).max(60, V.nameLength),
    festival: z.enum(FESTIVAL_PRESETS, { error: V.festival }),
    description: z.string().trim().max(200, V.description),
    startsOn: z.string().regex(DATE, V.dateFormat),
    endsOn: z.string().regex(DATE, V.dateFormat),
    isEnabled: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.endsOn < value.startsOn) {
      ctx.addIssue({ code: 'custom', path: ['endsOn'], message: V.dateOrder })
    }
  })

export type CampaignFormValues = z.input<typeof campaignFormSchema>
