import type { Campaign, CampaignInput, Coupon, CouponInput } from '@/features/promotions/types'

export interface PromotionService {
  listCoupons(): Promise<Coupon[]>
  createCoupon(input: CouponInput): Promise<Coupon>
  updateCoupon(id: string, input: CouponInput): Promise<Coupon>
  setCouponEnabled(id: string, isEnabled: boolean): Promise<Coupon>
  deleteCoupon(id: string): Promise<void>
  listCampaigns(): Promise<Campaign[]>
  createCampaign(input: CampaignInput): Promise<Campaign>
  updateCampaign(id: string, input: CampaignInput): Promise<Campaign>
  deleteCampaign(id: string): Promise<void>
}
