import { env } from '@/config/env'
import type { ReturnCaseService } from '@/features/returns/services/returnCaseService'
import { httpReturnCaseService } from '@/features/returns/services/httpReturnCaseService'
import { mockReturnCaseService } from '@/features/returns/services/mock/mockReturnCaseService'

export const returnCaseService: ReturnCaseService = env.useMockServices ? mockReturnCaseService : httpReturnCaseService
