import type { Address, Paged } from '@/features/orders/types'
import type {
  AccountStatus,
  AddressInput,
  CustomerDetail,
  CustomerQuery,
  CustomerSummary,
  SupportTicket,
  TicketInput,
  TicketStatus,
} from '@/features/customers/types'

export interface CustomerService {
  list(query: CustomerQuery): Promise<Paged<CustomerSummary>>
  get(id: string): Promise<CustomerDetail>
  setAccountStatus(id: string, status: AccountStatus): Promise<CustomerDetail>
  saveAddress(customerId: string, addressId: string | null, input: AddressInput): Promise<Address[]>
  removeAddress(customerId: string, addressId: string): Promise<Address[]>
  setDefaultAddress(customerId: string, addressId: string): Promise<Address[]>
  addTicket(customerId: string, input: TicketInput): Promise<SupportTicket[]>
  setTicketStatus(customerId: string, ticketId: string, status: TicketStatus): Promise<SupportTicket[]>
}
