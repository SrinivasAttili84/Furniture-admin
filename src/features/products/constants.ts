import { ROUTES } from '@/constants/routes'
import type { ProductCategory } from '@/features/products/types'

export const SUBCATEGORIES: Record<ProductCategory, readonly string[]> = {
  'Living Room': ['Sofas', 'Accent Chairs', 'TV Units', 'Coffee Tables'],
  Dining: ['Dining Tables', 'Dining Chairs', 'Sideboards'],
  Bedroom: ['Beds', 'Wardrobes', 'Bedside Tables'],
  Storage: ['Cabinets', 'Shelving', 'Chest of Drawers'],
}

export const PAGE_SIZE = 10
export const LOW_STOCK_THRESHOLD = 10
export const MAX_IMAGES = 8
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_WARRANTY_MONTHS = 120

export const productNewPath = `${ROUTES.products}/new`
export const productEditPath = (id: string): string => `${ROUTES.products}/${id}/edit`
