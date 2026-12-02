import { ENDPOINTS } from '@/services/endpoints'
import { getRequest, postRequest } from '@/services/http/apiClient'
import type { OrderService } from '@/features/orders/services/orderService'

// Ready for the FastAPI backend. Inactive while mock services are enabled.
export const httpOrderService: OrderService = {
  list: (query) => getRequest(ENDPOINTS.orders.list, { ...query }),
  get: (id) => getRequest(ENDPOINTS.orders.detail(id)),
  updateStatus: (id, input) => postRequest(ENDPOINTS.orders.updateStatus(id), input),
  ship: (id, input) => postRequest(ENDPOINTS.orders.ship(id), input),
  cancel: (id, input) => postRequest(ENDPOINTS.orders.cancel(id), input),
  requestReturn: (id, input) => postRequest(ENDPOINTS.orders.requestReturn(id), input),
  resolveReturn: (id, input) => postRequest(ENDPOINTS.orders.resolveReturn(id, input.returnId), { decision: input.decision }),
}
