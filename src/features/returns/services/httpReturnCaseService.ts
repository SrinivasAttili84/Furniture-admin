import { ENDPOINTS } from '@/services/endpoints'
import { getRequest, postRequest } from '@/services/http/apiClient'
import type { ReturnCaseService } from '@/features/returns/services/returnCaseService'
import type { ReturnCase, ReturnCaseCreateInput } from '@/features/returns/types'

// Ready for the FastAPI backend; inactive while mock services are enabled.
export const httpReturnCaseService: ReturnCaseService = {
  list: (query) => getRequest<ReturnCase[]>(ENDPOINTS.returns.list, { ...query }),
  approve: (id) => postRequest<ReturnCase>(ENDPOINTS.returns.approve(id)),
  reject: (id) => postRequest<ReturnCase>(ENDPOINTS.returns.reject(id)),
  complete: (id) => postRequest<ReturnCase>(ENDPOINTS.returns.complete(id)),
  markRefundProcessed: (id) => postRequest<ReturnCase>(ENDPOINTS.returns.refund(id)),
  create: (input) => postRequest<ReturnCase, ReturnCaseCreateInput>(ENDPOINTS.returns.list, input),
}
