import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/constants/queryKeys'
import { orderService } from '@/features/orders/services'
import type { OrderQuery, OrderStatus, PaymentStatus } from '@/features/orders/types'
import { normalizeApiError } from '@/services/http/errors'

const PAGE_SIZE = 10

export function useOrdersViewModel() {
  const [search, setSearchValue] = useState('')
  const [status, setStatusValue] = useState<OrderStatus | 'all'>('all')
  const [paymentStatus, setPaymentValue] = useState<PaymentStatus | 'all'>('all')
  const [periodDays, setPeriodValue] = useState<number | null>(null)
  const [page, setPage] = useState(1)

  // Any filter change returns to the first page so the results stay consistent.
  const query: OrderQuery = { search, status, paymentStatus, periodDays, page, pageSize: PAGE_SIZE }
  const list = useQuery({
    queryKey: queryKeys.orders.list(query),
    queryFn: () => orderService.list(query),
    placeholderData: keepPreviousData,
  })

  const filtersActive = search.trim() !== '' || status !== 'all' || paymentStatus !== 'all' || periodDays !== null

  return {
    rows: list.data?.items ?? [],
    total: list.data?.total ?? 0,
    page,
    pageSize: PAGE_SIZE,
    setPage,
    isLoading: list.isPending,
    errorMessage: list.error ? normalizeApiError(list.error).message : null,
    retry: () => void list.refetch(),
    search,
    setSearch: (value: string) => {
      setSearchValue(value)
      setPage(1)
    },
    status,
    setStatus: (value: OrderStatus | 'all') => {
      setStatusValue(value)
      setPage(1)
    },
    paymentStatus,
    setPaymentStatus: (value: PaymentStatus | 'all') => {
      setPaymentValue(value)
      setPage(1)
    },
    periodDays,
    setPeriodDays: (value: number | null) => {
      setPeriodValue(value)
      setPage(1)
    },
    filtersActive,
    clearFilters: () => {
      setSearchValue('')
      setStatusValue('all')
      setPaymentValue('all')
      setPeriodValue(null)
      setPage(1)
    },
  }
}
