import type { DashboardFilter, ResolvedDateRange } from '@/features/dashboard/types'

const DAY_MS = 86_400_000

export const DEFAULT_FILTER: DashboardFilter = { range: '30d' }

const PRESET_DAYS = { '7d': 7, '30d': 30, '90d': 90 } as const

export function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

// Resolves the filter into concrete days plus the equal-length period immediately before it.
export function resolveRange(filter: DashboardFilter, now: Date = new Date()): ResolvedDateRange {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let start: Date
  let end: Date = today

  if (filter.range === 'custom' && filter.from && filter.to) {
    start = parseDateKey(filter.from)
    end = parseDateKey(filter.to)
  } else if (filter.range === 'ytd') {
    start = new Date(today.getFullYear(), 0, 1)
  } else {
    const presetDays = PRESET_DAYS[filter.range as keyof typeof PRESET_DAYS] ?? PRESET_DAYS['30d']
    start = addDays(today, -(presetDays - 1))
  }

  const days = Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1
  const previousEnd = addDays(start, -1)
  const previousStart = addDays(previousEnd, -(days - 1))

  return {
    key: filter.range,
    start: toDateKey(start),
    end: toDateKey(end),
    previousStart: toDateKey(previousStart),
    previousEnd: toDateKey(previousEnd),
    days,
  }
}
