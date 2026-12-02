import { z } from 'zod'
import { STRINGS } from '@/constants/strings'
import { PRODUCT_CATEGORIES } from '@/features/products/types'
import { MAX_IMAGES, MAX_WARRANTY_MONTHS, SUBCATEGORIES } from '@/features/products/constants'

const V = STRINGS.products.validation
const SKU_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]{2,39}$/

const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

const requiredNumber = z.number({ error: V.number })

const variantSchema = z
  .object({
    id: z.string(),
    sku: z.string().trim().regex(SKU_PATTERN, V.variantSku),
    size: z.string().trim().max(60, V.textMax),
    colour: z.string().trim().max(60, V.textMax),
    fabric: z.string().trim().max(60, V.textMax),
    finish: z.string().trim().max(60, V.textMax),
    stock: requiredNumber.int(V.stockInteger).nonnegative(V.stockInteger),
    priceAdjustment: requiredNumber,
  })
  .refine((variant) => [variant.size, variant.colour, variant.fabric, variant.finish].some((value) => value.length > 0), {
    message: V.variantAttribute,
    path: ['size'],
  })

export const productFormSchema = z
  .object({
    name: z.string().trim().min(1, V.nameRequired).max(120, V.nameMax),
    sku: z.string().trim().regex(SKU_PATTERN, V.skuFormat),
    description: z.string().trim().min(20, V.descriptionMin).max(2000, V.descriptionMax),
    category: z.enum(PRODUCT_CATEGORIES, { error: V.categoryRequired }),
    subcategory: z.string().trim().min(1, V.subcategoryRequired),
    brand: z.string().trim().min(1, V.brandRequired).max(80, V.textMax),
    material: z.string().trim().min(1, V.materialRequired).max(120, V.textMax),
    colour: z.string().trim().max(60, V.textMax),
    finish: z.string().trim().max(60, V.textMax),
    dimensions: z.object({
      lengthCm: requiredNumber.positive(V.dimensionPositive),
      widthCm: requiredNumber.positive(V.dimensionPositive),
      heightCm: requiredNumber.positive(V.dimensionPositive),
    }),
    weightKg: requiredNumber.positive(V.weightPositive),
    originalPrice: requiredNumber.positive(V.pricePositive),
    sellingPrice: requiredNumber.positive(V.pricePositive),
    gstRate: z.union([z.literal(0), z.literal(5), z.literal(12), z.literal(18), z.literal(28)], {
      error: V.gstRequired,
    }),
    stockQuantity: requiredNumber.int(V.stockInteger).nonnegative(V.stockInteger),
    warrantyMonths: requiredNumber
      .int(V.warrantyRange)
      .min(0, V.warrantyRange)
      .max(MAX_WARRANTY_MONTHS, V.warrantyRange),
    assemblyInstructions: z.string().trim().max(3000, V.textMax),
    seoTitle: z.string().trim().max(60, V.seoTitle),
    seoDescription: z.string().trim().max(160, V.seoDescription),
    isFeatured: z.boolean(),
    isActive: z.boolean(),
    images: z
      .array(z.object({ id: z.string(), url: z.string().min(1), name: z.string() }))
      .min(1, V.imageRequired)
      .max(MAX_IMAGES, V.imageLimit),
    videos: z.array(
      z.object({
        id: z.string(),
        url: z
          .string()
          .trim()
          .refine(isHttpUrl, V.videoUrl),
        title: z.string().trim().max(120, V.textMax),
      }),
    ),
    variants: z.array(variantSchema),
  })
  .superRefine((data, ctx) => {
    if (data.sellingPrice > data.originalPrice) {
      ctx.addIssue({ code: 'custom', message: V.sellingAboveOriginal, path: ['sellingPrice'] })
    }
    if (!SUBCATEGORIES[data.category].includes(data.subcategory)) {
      ctx.addIssue({ code: 'custom', message: V.subcategoryInvalid, path: ['subcategory'] })
    }
    const seen = new Set<string>()
    data.variants.forEach((variant, index) => {
      const sku = variant.sku.toUpperCase()
      if (sku === data.sku.toUpperCase()) {
        ctx.addIssue({ code: 'custom', message: V.variantSkuMatchesBase, path: ['variants', index, 'sku'] })
      }
      if (seen.has(sku)) {
        ctx.addIssue({ code: 'custom', message: V.variantSkuUnique, path: ['variants', index, 'sku'] })
      }
      seen.add(sku)
    })
  })
