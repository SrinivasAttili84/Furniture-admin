import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { STRINGS } from '@/constants/strings'
import { queryKeys } from '@/constants/queryKeys'
import { productService } from '@/features/products/services'
import type { ProductSummary } from '@/features/products/types'
import { promotionService } from '@/features/promotions/services'
import type {
  Campaign,
  CampaignInput,
  Coupon,
  CouponInput,
  CouponStatus,
  CouponStatusFilter,
  PromotionsTab,
} from '@/features/promotions/types'
import { campaignStatus, couponStatus, toDateKey } from '@/features/promotions/utils/promotionMath'
import { normalizeApiError } from '@/services/http/errors'

const P = STRINGS.promotions
export const PROMOTIONS_TABS: readonly PromotionsTab[] = ['coupons', 'campaigns']

export type CouponEditor = { mode: 'create' } | { mode: 'edit'; coupon: Coupon }
export type CampaignEditor = { mode: 'create' } | { mode: 'edit'; campaign: Campaign }
export type PendingDelete =
  | { kind: 'coupon'; id: string; label: string }
  | { kind: 'campaign'; id: string; label: string; linkedCoupons: number }

export interface CouponRow {
  coupon: Coupon
  status: CouponStatus
}

export interface CampaignRow {
  campaign: Campaign
  status: CouponStatus
  couponCount: number
}

export function usePromotionsViewModel() {
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab') ?? ''
  const tab: PromotionsTab = (PROMOTIONS_TABS as readonly string[]).includes(tabParam) ? (tabParam as PromotionsTab) : 'coupons'

  const setTab = (next: PromotionsTab) =>
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        params.set('tab', next)
        return params
      },
      { replace: true },
    )

  const couponsQuery = useQuery({
    queryKey: queryKeys.promotions.coupons(),
    queryFn: () => promotionService.listCoupons(),
  })
  const campaignsQuery = useQuery({
    queryKey: queryKeys.promotions.campaigns(),
    queryFn: () => promotionService.listCampaigns(),
  })
  // Products feed the product-specific scope and the tester. One page of 200 is enough for the admin catalogue.
  const productsQuery = useQuery({
    queryKey: queryKeys.products.list({ search: '', category: 'all', status: 'all', sort: 'name-asc', page: 1, pageSize: 200 }),
    queryFn: () =>
      productService.list({ search: '', category: 'all', status: 'all', sort: 'name-asc', page: 1, pageSize: 200 }),
  })

  const coupons = useMemo(() => couponsQuery.data ?? [], [couponsQuery.data])
  const campaigns = useMemo(() => campaignsQuery.data ?? [], [campaignsQuery.data])
  const products: ProductSummary[] = useMemo(() => productsQuery.data?.items ?? [], [productsQuery.data])
  const today = toDateKey(new Date())

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<CouponStatusFilter>('all')
  const [notice, setNotice] = useState<string | null>(null)
  const [couponEditor, setCouponEditor] = useState<CouponEditor | null>(null)
  const [campaignEditor, setCampaignEditor] = useState<CampaignEditor | null>(null)
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)

  const filtersActive = search.trim() !== '' || statusFilter !== 'all'
  const clearFilters = () => {
    setSearch('')
    setStatusFilter('all')
  }

  const couponRows: CouponRow[] = useMemo(() => {
    const term = search.trim().toLowerCase()
    return coupons
      .map((coupon) => ({ coupon, status: couponStatus(coupon, today) }))
      .filter(({ coupon, status }) => {
        if (statusFilter !== 'all' && status !== statusFilter) return false
        if (!term) return true
        return coupon.code.toLowerCase().includes(term) || coupon.description.toLowerCase().includes(term)
      })
  }, [coupons, search, statusFilter, today])

  const campaignRows: CampaignRow[] = useMemo(
    () =>
      campaigns.map((campaign) => ({
        campaign,
        status: campaignStatus(campaign, today),
        couponCount: coupons.filter((coupon) => coupon.campaignId === campaign.id).length,
      })),
    [campaigns, coupons, today],
  )

  const invalidatePromotions = () => queryClient.invalidateQueries({ queryKey: queryKeys.promotions.all })

  const saveCouponMutation = useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: CouponInput }) =>
      id ? promotionService.updateCoupon(id, input) : promotionService.createCoupon(input),
    onSuccess: async (_coupon, variables) => {
      await invalidatePromotions()
      setNotice(variables.id ? P.couponUpdated : P.couponCreated)
      setCouponEditor(null)
    },
  })

  const toggleCouponMutation = useMutation({
    mutationFn: ({ id, isEnabled }: { id: string; isEnabled: boolean }) => promotionService.setCouponEnabled(id, isEnabled),
    onSuccess: async (_coupon, variables) => {
      await invalidatePromotions()
      setNotice(variables.isEnabled ? P.couponEnabled : P.couponDisabled)
    },
  })

  const saveCampaignMutation = useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: CampaignInput }) =>
      id ? promotionService.updateCampaign(id, input) : promotionService.createCampaign(input),
    onSuccess: async (_campaign, variables) => {
      await invalidatePromotions()
      setNotice(variables.id ? P.campaignUpdated : P.campaignCreated)
      setCampaignEditor(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (target: PendingDelete) =>
      target.kind === 'coupon' ? promotionService.deleteCoupon(target.id) : promotionService.deleteCampaign(target.id),
    onSuccess: async (_result, target) => {
      await invalidatePromotions()
      setPendingDelete(null)
      setNotice(target.kind === 'coupon' ? P.couponDeleted : P.campaignDeleted)
    },
  })

  const loadError = (error: unknown) => (error ? normalizeApiError(error).message : null)
  const saveError = (error: unknown) => (error ? normalizeApiError(error).message : null)

  return {
    tab,
    setTab,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    filtersActive,
    clearFilters,
    today,
    couponRows,
    campaignRows,
    coupons,
    campaigns,
    products,
    couponsLoading: couponsQuery.isPending,
    couponsError: loadError(couponsQuery.error),
    retryCoupons: () => couponsQuery.refetch(),
    campaignsLoading: campaignsQuery.isPending,
    campaignsError: loadError(campaignsQuery.error),
    retryCampaigns: () => campaignsQuery.refetch(),
    productsLoading: productsQuery.isPending,
    notice,
    dismissNotice: () => setNotice(null),

    couponEditor,
    openCreateCoupon: () => setCouponEditor({ mode: 'create' }),
    openEditCoupon: (coupon: Coupon) => setCouponEditor({ mode: 'edit', coupon }),
    closeCouponEditor: () => setCouponEditor(null),
    saveCoupon: (id: string | null, input: CouponInput) => saveCouponMutation.mutate({ id, input }),
    isSavingCoupon: saveCouponMutation.isPending,
    couponSaveError: saveError(saveCouponMutation.error),

    campaignEditor,
    openCreateCampaign: () => setCampaignEditor({ mode: 'create' }),
    openEditCampaign: (campaign: Campaign) => setCampaignEditor({ mode: 'edit', campaign }),
    closeCampaignEditor: () => setCampaignEditor(null),
    saveCampaign: (id: string | null, input: CampaignInput) => saveCampaignMutation.mutate({ id, input }),
    isSavingCampaign: saveCampaignMutation.isPending,
    campaignSaveError: saveError(saveCampaignMutation.error),

    toggleCoupon: (coupon: Coupon) => toggleCouponMutation.mutate({ id: coupon.id, isEnabled: !coupon.isEnabled }),
    isTogglingCoupon: toggleCouponMutation.isPending,

    pendingDelete,
    askDeleteCoupon: (coupon: Coupon) => setPendingDelete({ kind: 'coupon', id: coupon.id, label: coupon.code }),
    askDeleteCampaign: (row: CampaignRow) =>
      setPendingDelete({ kind: 'campaign', id: row.campaign.id, label: row.campaign.name, linkedCoupons: row.couponCount }),
    cancelDelete: () => setPendingDelete(null),
    confirmDelete: () => {
      if (pendingDelete) deleteMutation.mutate(pendingDelete)
    },
    isDeleting: deleteMutation.isPending,
    deleteError: saveError(deleteMutation.error),
  }
}
