import { env } from '@/config/env'
import type { DashboardService } from '@/features/dashboard/services/dashboardService'
import { httpDashboardService } from '@/features/dashboard/services/httpDashboardService'
import { mockDashboardService } from '@/features/dashboard/services/mock/mockDashboardService'

export const dashboardService: DashboardService = env.useMockServices
  ? mockDashboardService
  : httpDashboardService
