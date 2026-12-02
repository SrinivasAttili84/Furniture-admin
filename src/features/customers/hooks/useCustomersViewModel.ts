import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/constants/queryKeys'
import { customerService } from '@/features/customers/services'
import type { AccountStatus, CustomerQuery, Segment } from '@/features/customers/types'
import { normalizeApiError } from '@/services/http/errors'

const PAGE_SIZE = 10

export function useCustomersViewModel() {
  const [search, setSearchValue] = useState('')
  const [accountStatus, setStatusValue] = useState<AccountStatus | 'all'>('all')
  const [segment, setSegmentValue] = useState<Segment | 'all'>('all')
  const [page, setPage] = useState(1)

  const query: CustomerQuery = { search, accountStatus, segment, page, pageSize: PAGE_SIZE }
  const list = useQuery({
    queryKey: queryKeys.customers.list(query),
    queryFn: () => customerService.list(query),
    placeholderData: keepPreviousData,
  })
  const filtersActive = search.trim() !== '' || accountStatus !== 'all' || segment !== 'all'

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
    accountStatus,
    setAccountStatus: (value: AccountStatus | 'all') => {
      setStatusValue(value)
      setPage(1)
    },
    segment,
    setSegment: (value: Segment | 'all') => {
      setSegmentValue(value)
      setPage(1)
    },
    filtersActive,
    clearFilters: () => {
      setSearchValue('')
      setStatusValue('all')
      setSegmentValue('all')
      setPage(1)
    },
  }
}
