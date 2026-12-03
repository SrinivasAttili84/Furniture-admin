import { STRINGS } from '@/constants/strings'
import type { PromotionService } from '@/features/promotions/services/promotionService'
import { createSeedCampaigns, createSeedCoupons } from '@/features/promotions/services/mock/mockPromotionData'
import type { Campaign, CampaignInput, Coupon, CouponInput } from '@/features/promotions/types'
import { mockApiError } from '@/services/mock/mockApiError'
import { simulateLatency } from '@/services/mock/simulateLatency'

const V = STRINGS.promotions.validation

let couponRecords: Coupon[] | null = null
let campaignRecords: Campaign[] | null = null
const coupons = (): Coupon[] => {
  couponRecords ??= createSeedCoupons()
  return couponRecords
}
const campaigns = (): Campaign[] => {
  campaignRecords ??= createSeedCampaigns()
  return campaignRecords
}

const nowIso = (): string => new Date().toISOString()
const normalizeCode = (code: string): string => code.trim().toUpperCase()

function assertCouponInput(input: CouponInput, id?: string): void {
  const code = normalizeCode(input.code)
  if (coupons().some((item) => item.id !== id && item.code === code)) throw mockApiError(409, V.codeTaken)
  if (input.campaignId && !campaigns().some((item) => item.id === input.campaignId)) throw mockApiError(422, V.notFound)
}

export const mockPromotionService: PromotionService = {
  async listCoupons() {
    await simulateLatency(300)
    return structuredClone(coupons())
  },

  async createCoupon(input) {
    await simulateLatency(450)
    assertCouponInput(input)
    const now = nowIso()
    const record: Coupon = { ...input, code: normalizeCode(input.code), id: crypto.randomUUID(), usedCount: 0, createdAt: now, updatedAt: now }
    coupons().unshift(record)
    return structuredClone(record)
  },

  async updateCoupon(id, input) {
    await simulateLatency(450)
    const index = coupons().findIndex((item) => item.id === id)
    if (index === -1) throw mockApiError(404, V.notFound)
    assertCouponInput(input, id)
    // Usage is recorded by orders, so an admin edit never changes usedCount.
    const updated: Coupon = { ...coupons()[index], ...input, code: normalizeCode(input.code), updatedAt: nowIso() }
    coupons()[index] = updated
    return structuredClone(updated)
  },

  async setCouponEnabled(id, isEnabled) {
    await simulateLatency(300)
    const coupon = coupons().find((item) => item.id === id)
    if (!coupon) throw mockApiError(404, V.notFound)
    coupon.isEnabled = isEnabled
    coupon.updatedAt = nowIso()
    return structuredClone(coupon)
  },

  async deleteCoupon(id) {
    await simulateLatency(350)
    const index = coupons().findIndex((item) => item.id === id)
    if (index === -1) throw mockApiError(404, V.notFound)
    coupons().splice(index, 1)
  },

  async listCampaigns() {
    await simulateLatency(300)
    return structuredClone(campaigns())
  },

  async createCampaign(input: CampaignInput) {
    await simulateLatency(450)
    const record: Campaign = { ...input, id: crypto.randomUUID(), createdAt: nowIso() }
    campaigns().unshift(record)
    return structuredClone(record)
  },

  async updateCampaign(id, input) {
    await simulateLatency(450)
    const index = campaigns().findIndex((item) => item.id === id)
    if (index === -1) throw mockApiError(404, V.notFound)
    const updated: Campaign = { ...campaigns()[index], ...input }
    campaigns()[index] = updated
    return structuredClone(updated)
  },

  async deleteCampaign(id) {
    await simulateLatency(350)
    const index = campaigns().findIndex((item) => item.id === id)
    if (index === -1) throw mockApiError(404, V.notFound)
    campaigns().splice(index, 1)
    // Coupons stay, but they are unlinked so no coupon points at a missing campaign.
    coupons().forEach((coupon) => {
      if (coupon.campaignId === id) coupon.campaignId = null
    })
  },
}
