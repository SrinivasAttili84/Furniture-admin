import type { ProductCategory } from '@/features/products/types'
import type { Campaign, Coupon, CouponStatus } from '@/features/promotions/types'

export const round2 = (value: number): number => Math.round(value * 100) / 100

/** Local calendar date as YYYY-MM-DD. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

type CouponTiming = Pick<Coupon, 'isEnabled' | 'startsOn' | 'expiresOn' | 'totalUsageLimit' | 'usedCount'>

export function isUsageExhausted(coupon: CouponTiming): boolean {
  return coupon.totalUsageLimit !== null && coupon.usedCount >= coupon.totalUsageLimit
}

/** Status is derived from dates and usage, so it stays correct without a background job. */
export function couponStatus(coupon: CouponTiming, today: string): CouponStatus {
  if (!coupon.isEnabled) return 'disabled'
  if (coupon.expiresOn < today || isUsageExhausted(coupon)) return 'expired'
  if (coupon.startsOn > today) return 'scheduled'
  return 'active'
}

/** Campaign status uses the same date logic, and a disabled campaign reads as disabled. */
export function campaignStatus(campaign: Pick<Campaign, 'isEnabled' | 'startsOn' | 'endsOn'>, today: string): CouponStatus {
  if (!campaign.isEnabled) return 'disabled'
  if (campaign.endsOn < today) return 'expired'
  if (campaign.startsOn > today) return 'scheduled'
  return 'active'
}

export interface CartLine {
  productId: string
  category: ProductCategory
  /** Line total before coupon, GST-inclusive, as shown to the customer. */
  lineTotal: number
}

export type QuoteBlockReason = 'disabled' | 'scheduled' | 'expired' | 'exhausted' | 'minOrder' | 'noEligibleItems'

export interface CouponQuote {
  reason: QuoteBlockReason | null
  subtotal: number
  eligibleSubtotal: number
  discount: number
  payable: number
}

/** Applies a coupon's rules to a cart. Used by the admin tester only; checkout is not part of this module. */
export function quoteCoupon(coupon: Coupon, lines: CartLine[], today: string): CouponQuote {
  const subtotal = round2(lines.reduce((sum, line) => sum + line.lineTotal, 0))
  const blocked = (reason: QuoteBlockReason): CouponQuote => ({
    reason,
    subtotal,
    eligibleSubtotal: 0,
    discount: 0,
    payable: subtotal,
  })

  const status = couponStatus(coupon, today)
  if (status === 'disabled') return blocked('disabled')
  if (status === 'scheduled') return blocked('scheduled')
  if (status === 'expired') return blocked(isUsageExhausted(coupon) ? 'exhausted' : 'expired')
  if (subtotal < coupon.minOrderValue) return blocked('minOrder')

  const eligible = lines.filter((line) => {
    if (coupon.scope === 'all') return true
    if (coupon.scope === 'products') return coupon.productIds.includes(line.productId)
    return coupon.categories.includes(line.category)
  })
  const eligibleSubtotal = round2(eligible.reduce((sum, line) => sum + line.lineTotal, 0))
  if (eligibleSubtotal <= 0) return blocked('noEligibleItems')

  const raw = coupon.discountType === 'percentage' ? (eligibleSubtotal * coupon.discountValue) / 100 : coupon.discountValue
  const discount = round2(Math.min(raw, eligibleSubtotal))
  return { reason: null, subtotal, eligibleSubtotal, discount, payable: round2(subtotal - discount) }
}
