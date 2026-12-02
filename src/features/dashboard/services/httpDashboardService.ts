import { ENDPOINTS } from '@/services/endpoints'
import { getRequest } from '@/services/http/apiClient'
import type { DashboardSummary, ResolvedDateRange } from '@/features/dashboard/types'
import type { DashboardService } from '@/features/dashboard/services/dashboardService'

// Ready for the FastAPI backend; inactive while mock services are enabled.
export const httpDashboardService: DashboardService = {
  getSummary: (range: ResolvedDateRange) =>
    getRequest<DashboardSummary>(ENDPOINTS.dashboard.summary, {
      start: range.start,
      end: range.end,
      previousStart: range.previousStart,
      previousEnd: range.previousEnd,
    }),
}
