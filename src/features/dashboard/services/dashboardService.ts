import type { DashboardSummary, ResolvedDateRange } from '@/features/dashboard/types'

export interface DashboardService {
  getSummary(range: ResolvedDateRange): Promise<DashboardSummary>
}
