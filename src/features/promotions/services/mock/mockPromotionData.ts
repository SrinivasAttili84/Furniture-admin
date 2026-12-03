import type { Campaign, Coupon } from '@/features/promotions/types'
import { toDateKey } from '@/features/promotions/utils/promotionMath'
import { createSeedProducts } from '@/features/products/services/mock/mockProductData'

// Dates are relative to today so the seed always shows active, scheduled and expired examples.
function dayOffset(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

export function createSeedCampaigns(): Campaign[] {
  const createdAt = new Date().toISOString()
  return [
    {
      id: 'cmp-festive',
      name: 'Festive Season Sale',
      festival: 'Diwali',
      description: 'Seasonal offers across living room and dining furniture.',
      startsOn: dayOffset(-10),
      endsOn: dayOffset(20),
      isEnabled: true,
      createdAt,
    },
    {
      id: 'cmp-year-end',
      name: 'Year-End Clearance',
      festival: 'Christmas',
      description: 'Clearance on storage and bedroom pieces.',
      startsOn: dayOffset(-40),
      endsOn: dayOffset(-5),
      isEnabled: true,
      createdAt,
    },
  ]
}

export function createSeedCoupons(): Coupon[] {
  const now = new Date().toISOString()
  const firstProductId = createSeedProducts()[0]?.id ?? ''
  const base = {
    description: '',
    productIds: [] as string[],
    categories: [] as Coupon['categories'],
    createdAt: now,
    updatedAt: now,
  }
  return [
    {
      ...base,
      id: 'cpn-furni20',
      code: 'FURNI20',
      description: '20% off furniture orders',
      discountType: 'percentage',
      discountValue: 20,
      minOrderValue: 5000,
      scope: 'all',
      totalUsageLimit: 500,
      perCustomerLimit: 1,
      usedCount: 212,
      startsOn: dayOffset(-30),
      expiresOn: dayOffset(28),
      isEnabled: true,
      campaignId: 'cmp-festive',
    },
    {
      ...base,
      id: 'cpn-welcome10',
      code: 'WELCOME10',
      description: 'Flat ₹1,000 off a first order',
      discountType: 'fixed',
      discountValue: 1000,
      minOrderValue: 15000,
      scope: 'all',
      totalUsageLimit: null,
      perCustomerLimit: 1,
      usedCount: 84,
      startsOn: dayOffset(-60),
      expiresOn: dayOffset(28),
      isEnabled: true,
      campaignId: null,
    },
    {
      ...base,
      id: 'cpn-festive25',
      code: 'FESTIVE25',
      description: '25% off dining furniture',
      discountType: 'percentage',
      discountValue: 25,
      minOrderValue: 0,
      scope: 'categories',
      categories: ['Dining'],
      totalUsageLimit: 120,
      perCustomerLimit: null,
      usedCount: 120,
      startsOn: dayOffset(-60),
      expiresOn: dayOffset(-2),
      isEnabled: true,
      campaignId: 'cmp-festive',
    },
    {
      ...base,
      id: 'cpn-product5000',
      code: 'SOFA5000',
      description: '₹5,000 off a featured sofa',
      discountType: 'fixed',
      discountValue: 5000,
      minOrderValue: 0,
      scope: 'products',
      productIds: firstProductId ? [firstProductId] : [],
      totalUsageLimit: 50,
      perCustomerLimit: 1,
      usedCount: 9,
      startsOn: dayOffset(-5),
      expiresOn: dayOffset(45),
      isEnabled: true,
      campaignId: 'cmp-festive',
    },
    {
      ...base,
      id: 'cpn-newuser15',
      code: 'NEWUSER15',
      description: '15% off, starts next week',
      discountType: 'percentage',
      discountValue: 15,
      minOrderValue: 2000,
      scope: 'all',
      totalUsageLimit: null,
      perCustomerLimit: 1,
      usedCount: 0,
      startsOn: dayOffset(7),
      expiresOn: dayOffset(60),
      isEnabled: true,
      campaignId: null,
    },
  ]
}
