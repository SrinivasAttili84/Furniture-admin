import { env } from '@/config/env'
import type { CustomerService } from '@/features/customers/services/customerService'
import { httpCustomerService } from '@/features/customers/services/httpCustomerService'
import { mockCustomerService } from '@/features/customers/services/mock/mockCustomerService'

export const customerService: CustomerService = env.useMockServices ? mockCustomerService : httpCustomerService
