import { useMemo } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/constants/queryKeys'
import { dashboardService } from '@/features/dashboard/services'
import { useDashboardFilters } from '@/features/dashboard/hooks/useDashboardFilters'
import { buildKpiCards } from '@/features/dashboard/utils/kpis'
import { normalizeApiError } from '@/services/http/errors'

export function useDashboardViewModel() {
  const { range, setPreset, setCustomRange } = useDashboardFilters()

  const query = useQuery({
    queryKey: queryKeys.dashboard.summary(range.start, range.end),
    queryFn: () => dashboardService.getSummary(range),
    placeholderData: keepPreviousData,
  })

  const data = query.data
  const kpis = useMemo(() => (data ? buildKpiCards(data.kpis, range) : null), [data, range])

  return {
    range,
    setPreset,
    setCustomRange,
    data,
    kpis,
    isLoading: query.isPending,
    errorMessage: query.error ? normalizeApiError(query.error).message : null,
    refetch: () => {
      void query.refetch()
    },
  }
}
