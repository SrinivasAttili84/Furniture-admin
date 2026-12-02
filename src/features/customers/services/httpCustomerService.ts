import { ENDPOINTS } from '@/services/endpoints'
import { getRequest, postRequest, putRequest, deleteRequest } from '@/services/http/apiClient'
import type { CustomerService } from '@/features/customers/services/customerService'

// Ready for the FastAPI backend. Inactive while mock services are enabled.
export const httpCustomerService: CustomerService = {
  list: (query) => getRequest(ENDPOINTS.customers.list, { ...query }),
  get: (id) => getRequest(ENDPOINTS.customers.detail(id)),
  setAccountStatus: (id, status) => putRequest(ENDPOINTS.customers.detail(id), { accountStatus: status }),
  saveAddress: (customerId, addressId, input) =>
    addressId
      ? putRequest(`${ENDPOINTS.customers.addresses(customerId)}/${addressId}`, input)
      : postRequest(ENDPOINTS.customers.addresses(customerId), input),
  removeAddress: (customerId, addressId) => deleteRequest(`${ENDPOINTS.customers.addresses(customerId)}/${addressId}`).then(() => getRequest(ENDPOINTS.customers.addresses(customerId))),
  setDefaultAddress: (customerId, addressId) =>
    postRequest(`${ENDPOINTS.customers.addresses(customerId)}/${addressId}/default`),
  addTicket: (customerId, input) => postRequest(ENDPOINTS.customers.tickets(customerId), input),
  setTicketStatus: (customerId, ticketId, status) =>
    putRequest(`${ENDPOINTS.customers.tickets(customerId)}/${ticketId}`, { status }),
}
