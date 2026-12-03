import type { ProductCategory } from '@/features/products/types'

export const FESTIVAL_PRESETS = [
  'Diwali',
  'Pongal',
  'Sankranti',
  'Ugadi',
  'Eid',
  'Christmas',
  'Onam',
  'Durga Puja',
  'Holi',
  'New Year',
  'Independence Day',
  'Custom',
] as const
export type FestivalPreset = (typeof FESTIVAL_PRESETS)[number]

export type DiscountType = 'percentage' | 'fixed'
export type CouponScope = 'all' | 'products' | 'categories'
export type CouponStatus = 'active' | 'scheduled' | 'expired' | 'disabled'
export type CouponStatusFilter = 'all' | CouponStatus
export type PromotionsTab = 'coupons' | 'campaigns'

/** Dates are stored as YYYY-MM-DD so they match <input type="date"> and compare as strings. */
export interface Coupon {
  id: string
  code: string
  description: string
  discountType: DiscountType
  discountValue: number
  minOrderValue: number
  scope: CouponScope
  productIds: string[]
  categories: ProductCategory[]
  totalUsageLimit: number | null
  perCustomerLimit: number | null
  usedCount: number
  startsOn: string
  expiresOn: string
  isEnabled: boolean
  campaignId: string | null
  createdAt: string
  updatedAt: string
}

export type CouponInput = Omit<Coupon, 'id' | 'usedCount' | 'createdAt' | 'updatedAt'>

export interface Campaign {
  id: string
  name: string
  festival: FestivalPreset
  description: string
  startsOn: string
  endsOn: string
  isEnabled: boolean
  createdAt: string
}

export type CampaignInput = Omit<Campaign, 'id' | 'createdAt'>
