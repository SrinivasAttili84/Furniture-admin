import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { DashboardRangeKey } from '@/features/dashboard/types'
import { parseDashboardFilter } from '@/features/dashboard/schemas/dashboardFilterSchema'
import { resolveRange } from '@/features/dashboard/utils/dateRange'

// The date range lives in the URL so filtered views can be shared and the back button works.
export function useDashboardFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.toString()

  const range = useMemo(() => resolveRange(parseDashboardFilter(new URLSearchParams(search))), [search])

  const setPreset = useCallback(
    (key: DashboardRangeKey) => {
      if (key === 'custom') {
        setSearchParams({ range: 'custom', from: range.start, to: range.end })
        return
      }
      setSearchParams({ range: key })
    },
    [range.start, range.end, setSearchParams],
  )

  const setCustomRange = useCallback(
    (from: string, to: string) => setSearchParams({ range: 'custom', from, to }),
    [setSearchParams],
  )

  return { range, setPreset, setCustomRange }
}
