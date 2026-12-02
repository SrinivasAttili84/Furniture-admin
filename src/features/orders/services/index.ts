import { env } from '@/config/env'
import type { OrderService } from '@/features/orders/services/orderService'
import { httpOrderService } from '@/features/orders/services/httpOrderService'
import { mockOrderService } from '@/features/orders/services/mock/mockOrderService'

export const orderService: OrderService = env.useMockServices ? mockOrderService : httpOrderService
