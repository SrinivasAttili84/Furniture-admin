import { LOW_STOCK_THRESHOLD } from '@/features/products/constants'
import type { Product, ProductInput, ProductVariant } from '@/features/products/types'

export const EMPTY_PRODUCT_FORM: ProductInput = {
  name: '',
  sku: '',
  description: '',
  category: 'Living Room',
  subcategory: '',
  brand: '',
  material: '',
  colour: '',
  finish: '',
  dimensions: { lengthCm: Number.NaN, widthCm: Number.NaN, heightCm: Number.NaN },
  weightKg: Number.NaN,
  originalPrice: Number.NaN,
  sellingPrice: Number.NaN,
  gstRate: 18,
  stockQuantity: Number.NaN,
  warrantyMonths: Number.NaN,
  assemblyInstructions: '',
  seoTitle: '',
  seoDescription: '',
  isFeatured: false,
  isActive: false,
  images: [],
  videos: [],
  variants: [],
}

export function createLocalId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

export function createEmptyVariant(): ProductVariant {
  return {
    id: createLocalId('var'),
    sku: '',
    size: '',
    colour: '',
    fabric: '',
    finish: '',
    stock: 0,
    priceAdjustment: 0,
  }
}

export function toFormValues(product: Product): ProductInput {
  const { id, createdAt, updatedAt, ...values } = product
  void id
  void createdAt
  void updatedAt
  return values
}

/** Normalises a validated form before it is sent to the service layer. */
export function prepareForSubmit(values: ProductInput): ProductInput {
  const variants = values.variants.map((variant) => ({
    ...variant,
    sku: variant.sku.trim().toUpperCase(),
    size: variant.size.trim(),
    colour: variant.colour.trim(),
    fabric: variant.fabric.trim(),
    finish: variant.finish.trim(),
  }))
  const variantStock = variants.reduce((total, variant) => total + variant.stock, 0)
  return {
    ...values,
    name: values.name.trim(),
    sku: values.sku.trim().toUpperCase(),
    description: values.description.trim(),
    variants,
    stockQuantity: variants.length > 0 ? variantStock : values.stockQuantity,
  }
}

export type StockLevel = 'in' | 'low' | 'out'

export function getStockLevel(stock: number): StockLevel {
  if (stock <= 0) return 'out'
  if (stock <= LOW_STOCK_THRESHOLD) return 'low'
  return 'in'
}

export function discountPercent(originalPrice: number, sellingPrice: number): number {
  if (!Number.isFinite(originalPrice) || !Number.isFinite(sellingPrice) || originalPrice <= 0) return 0
  return Math.max(0, Math.round((1 - sellingPrice / originalPrice) * 100))
}

export function priceWithGst(sellingPrice: number, gstRate: number): number {
  return Math.round(sellingPrice * (1 + gstRate / 100))
}
