import { env } from '@/config/env'
import type { InventoryService } from '@/features/inventory/services/inventoryService'
import { httpInventoryService } from '@/features/inventory/services/httpInventoryService'
import { mockInventoryService } from '@/features/inventory/services/mock/mockInventoryService'

export const inventoryService: InventoryService = env.useMockServices ? mockInventoryService : httpInventoryService
