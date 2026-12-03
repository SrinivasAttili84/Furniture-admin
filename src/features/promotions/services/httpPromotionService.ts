import { ENDPOINTS } from '@/services/endpoints'
import { deleteRequest, getRequest, postRequest, putRequest } from '@/services/http/apiClient'
import type { PromotionService } from '@/features/promotions/services/promotionService'
import type { Campaign, CampaignInput, Coupon, CouponInput } from '@/features/promotions/types'

// Ready for the FastAPI backend; inactive while mock services are enabled.
export const httpPromotionService: PromotionService = {
  listCoupons: () => getRequest<Coupon[]>(ENDPOINTS.promotions.coupons),
  createCoupon: (input) => postRequest<Coupon, CouponInput>(ENDPOINTS.promotions.coupons, input),
  updateCoupon: (id, input) => putRequest<Coupon, CouponInput>(ENDPOINTS.promotions.coupon(id), input),
  setCouponEnabled: (id, isEnabled) =>
    putRequest<Coupon, { isEnabled: boolean }>(ENDPOINTS.promotions.coupon(id), { isEnabled }),
  deleteCoupon: (id) => deleteRequest(ENDPOINTS.promotions.coupon(id)),
  listCampaigns: () => getRequest<Campaign[]>(ENDPOINTS.promotions.campaigns),
  createCampaign: (input) => postRequest<Campaign, CampaignInput>(ENDPOINTS.promotions.campaigns, input),
  updateCampaign: (id, input) => putRequest<Campaign, CampaignInput>(ENDPOINTS.promotions.campaign(id), input),
  deleteCampaign: (id) => deleteRequest(ENDPOINTS.promotions.campaign(id)),
}
