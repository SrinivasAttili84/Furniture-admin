import { z } from 'zod'
import { DEFAULT_FILTER } from '@/features/dashboard/utils/dateRange'
import type { DashboardFilter } from '@/features/dashboard/types'

const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

export const dashboardFilterSchema = z
  .object({
    range: z.enum(['7d', '30d', '90d', 'ytd', 'custom']).default('30d'),
    from: dateKey.optional(),
    to: dateKey.optional(),
  })
  .refine(
    (value) =>
      value.range !== 'custom' ||
      (value.from !== undefined && value.to !== undefined && value.from <= value.to),
    { message: 'Custom range needs a valid from and to date' },
  )

// Invalid or missing URL parameters fall back to the default filter instead of erroring.
export function parseDashboardFilter(params: URLSearchParams): DashboardFilter {
  const result = dashboardFilterSchema.safeParse({
    range: params.get('range') ?? undefined,
    from: params.get('from') ?? undefined,
    to: params.get('to') ?? undefined,
  })
  return result.success ? result.data : DEFAULT_FILTER
}
