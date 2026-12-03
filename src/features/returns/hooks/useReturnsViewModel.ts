import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { STRINGS } from '@/constants/strings'
import { queryKeys } from '@/constants/queryKeys'
import { orderService } from '@/features/orders/services'
import type { OrderSummary } from '@/features/orders/types'
import { returnCaseService } from '@/features/returns/services'
import type { CaseStatus, ReturnCase, ReturnCaseCreateInput, ReturnCaseQuery, ReturnCaseType } from '@/features/returns/types'
import { downloadCsv, toCsv } from '@/lib/csv'
import { formatDateShort } from '@/lib/formatters'
import { normalizeApiError } from '@/services/http/errors'

const R = STRINGS.returns

export const RETURNS_TABS = ['returns', 'replacements', 'damage', 'refunds'] as const
export type ReturnsTab = (typeof RETURNS_TABS)[number]
export const PERIOD_OPTIONS: (number | null)[] = [7, 30, 90, null]

const TAB_TYPE: Record<ReturnsTab, ReturnCaseType | 'all'> = {
  returns: 'return',
  replacements: 'replacement',
  damage: 'damage',
  refunds: 'all',
}

const EVERYTHING: ReturnCaseQuery = { type: 'all', status: 'all', periodDays: null, search: '', refundsOnly: false }

export function useReturnsViewModel() {
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab') ?? ''
  const tab: ReturnsTab = (RETURNS_TABS as readonly string[]).includes(tabParam) ? (tabParam as ReturnsTab) : 'returns'

  const setTab = (next: ReturnsTab) =>
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        params.set('tab', next)
        return params
      },
      { replace: true },
    )

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<CaseStatus | 'all'>('all')
  const [periodDays, setPeriodDays] = useState<number | null>(30)
  const [notice, setNotice] = useState<string | null>(null)
  const [complaintOpen, setComplaintOpen] = useState(false)
  const [pendingReject, setPendingReject] = useState<ReturnCase | null>(null)

  const query: ReturnCaseQuery = {
    type: TAB_TYPE[tab],
    status,
    periodDays,
    search,
    refundsOnly: tab === 'refunds',
  }
  const filtersActive = search.trim() !== '' || status !== 'all' || periodDays !== 30
  const clearFilters = () => {
    setSearch('')
    setStatus('all')
    setPeriodDays(30)
  }

  const listQuery = useQuery({
    queryKey: queryKeys.returns.list(query),
    queryFn: () => returnCaseService.list(query),
    placeholderData: keepPreviousData,
  })
  // KPIs always cover every case, so they do not move with the table filters.
  const summaryQuery = useQuery({
    queryKey: queryKeys.returns.list(EVERYTHING),
    queryFn: () => returnCaseService.list(EVERYTHING),
  })
  const ordersQuery = useQuery({
    queryKey: queryKeys.orders.list({ search: '', status: 'delivered', paymentStatus: 'all', periodDays: null, page: 1, pageSize: 100 }),
    queryFn: () =>
      orderService.list({ search: '', status: 'delivered', paymentStatus: 'all', periodDays: null, page: 1, pageSize: 100 }),
    enabled: complaintOpen,
  })

  const rows = useMemo(() => listQuery.data ?? [], [listQuery.data])
  const everything = useMemo(() => summaryQuery.data ?? [], [summaryQuery.data])
  const deliveredOrders: OrderSummary[] = useMemo(() => ordersQuery.data?.items ?? [], [ordersQuery.data])

  const kpis = useMemo(() => {
    const sum = (items: ReturnCase[]) => items.reduce((total, item) => total + item.refundAmount, 0)
    return {
      open: everything.filter((item) => item.status === 'requested').length,
      approved: everything.filter((item) => item.status === 'approved' || item.status === 'completed').length,
      refundPending: sum(everything.filter((item) => item.refundStatus === 'pending')),
      refunded: sum(everything.filter((item) => item.refundStatus === 'processed')),
    }
  }, [everything])

  const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.returns.all })
  const onDecided = async (message: string) => {
    await invalidate()
    setNotice(message)
  }

  const approveMutation = useMutation({
    mutationFn: (id: string) => returnCaseService.approve(id),
    onSuccess: () => onDecided(R.notices.approved),
  })
  const rejectMutation = useMutation({
    mutationFn: (id: string) => returnCaseService.reject(id),
    onSuccess: async () => {
      setPendingReject(null)
      await onDecided(R.notices.rejected)
    },
  })
  const completeMutation = useMutation({
    mutationFn: (id: string) => returnCaseService.complete(id),
    onSuccess: () => onDecided(R.notices.completed),
  })
  const refundMutation = useMutation({
    mutationFn: (id: string) => returnCaseService.markRefundProcessed(id),
    onSuccess: () => onDecided(R.notices.refundProcessed),
  })
  const createMutation = useMutation({
    mutationFn: (input: ReturnCaseCreateInput) => returnCaseService.create(input),
    onSuccess: async () => {
      setComplaintOpen(false)
      await onDecided(R.notices.created)
    },
  })

  const busy = approveMutation.isPending || rejectMutation.isPending || completeMutation.isPending || refundMutation.isPending
  const errorOf = (error: unknown) => (error ? normalizeApiError(error).message : null)

  const exportCsv = () => {
    const csv = toCsv(
      R.csv.headers,
      rows.map((item) => [
        item.caseNumber,
        R.types[item.type],
        item.orderNumber,
        item.customerName,
        item.itemName,
        item.itemCount,
        R.reasons[item.reason],
        R.status[item.status],
        item.refundAmount,
        R.refund[item.refundStatus],
        formatDateShort(item.requestedAt),
      ]),
    )
    const stamp = new Date().toISOString().slice(0, 10)
    downloadCsv(`returns-${tab}-${stamp}`, csv)
  }

  return {
    tab,
    setTab,
    search,
    setSearch,
    status,
    setStatus,
    periodDays,
    setPeriodDays,
    filtersActive,
    clearFilters,
    rows,
    isLoading: listQuery.isPending,
    errorMessage: errorOf(listQuery.error),
    retry: () => listQuery.refetch(),
    kpis,
    notice,
    dismissNotice: () => setNotice(null),
    busy,
    actionError: errorOf(approveMutation.error ?? rejectMutation.error ?? completeMutation.error ?? refundMutation.error),
    approve: (item: ReturnCase) => approveMutation.mutate(item.id),
    askReject: (item: ReturnCase) => setPendingReject(item),
    pendingReject,
    cancelReject: () => setPendingReject(null),
    confirmReject: () => {
      if (pendingReject) rejectMutation.mutate(pendingReject.id)
    },
    complete: (item: ReturnCase) => completeMutation.mutate(item.id),
    markRefundProcessed: (item: ReturnCase) => refundMutation.mutate(item.id),
    complaintOpen,
    openComplaint: () => setComplaintOpen(true),
    closeComplaint: () => setComplaintOpen(false),
    deliveredOrders,
    ordersLoading: ordersQuery.isPending,
    createComplaint: (input: ReturnCaseCreateInput) => createMutation.mutate(input),
    isCreating: createMutation.isPending,
    createError: errorOf(createMutation.error),
    exportCsv,
  }
}
