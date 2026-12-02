export const PRODUCT_CATEGORIES = ['Living Room', 'Dining', 'Bedroom', 'Storage'] as const
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export const GST_RATES = [0, 5, 12, 18, 28] as const
export type GstRate = (typeof GST_RATES)[number]

export const SORT_KEYS = [
  'newest',
  'oldest',
  'name-asc',
  'name-desc',
  'price-asc',
  'price-desc',
  'stock-asc',
  'stock-desc',
] as const
export type ProductSortKey = (typeof SORT_KEYS)[number]

export type PublicationFilter = 'all' | 'published' | 'unpublished'

export interface ProductImage {
  id: string
  url: string
  name: string
}

export interface ProductVideo {
  id: string
  url: string
  title: string
}

export interface ProductVariant {
  id: string
  sku: string
  size: string
  colour: string
  fabric: string
  finish: string
  stock: number
  priceAdjustment: number
}

export interface ProductDimensions {
  lengthCm: number
  widthCm: number
  heightCm: number
}

/** Form values and create/update payload. Numeric fields are NaN only while a form field is empty. */
export interface ProductInput {
  name: string
  sku: string
  description: string
  category: ProductCategory
  subcategory: string
  brand: string
  material: string
  colour: string
  finish: string
  dimensions: ProductDimensions
  weightKg: number
  originalPrice: number
  sellingPrice: number
  gstRate: GstRate
  stockQuantity: number
  warrantyMonths: number
  assemblyInstructions: string
  seoTitle: string
  seoDescription: string
  isFeatured: boolean
  isActive: boolean
  images: ProductImage[]
  videos: ProductVideo[]
  variants: ProductVariant[]
}

export interface Product extends ProductInput {
  id: string
  createdAt: string
  updatedAt: string
}

/** Row projection used by the listing table and CSV export. */
export interface ProductSummary {
  id: string
  name: string
  sku: string
  category: ProductCategory
  subcategory: string
  sellingPrice: number
  originalPrice: number
  stockQuantity: number
  isActive: boolean
  isFeatured: boolean
  createdAt: string
  thumbnail: string | null
  imageCount: number
}

export interface ProductListQuery {
  search: string
  category: ProductCategory | 'all'
  status: PublicationFilter
  sort: ProductSortKey
  page: number
  pageSize: number
}

export interface ProductListResult {
  items: ProductSummary[]
  total: number
  page: number
  pageSize: number
}
