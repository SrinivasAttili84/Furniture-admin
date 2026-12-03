import { env } from '@/config/env'
import type { PromotionService } from '@/features/promotions/services/promotionService'
import { httpPromotionService } from '@/features/promotions/services/httpPromotionService'
import { mockPromotionService } from '@/features/promotions/services/mock/mockPromotionService'

export const promotionService: PromotionService = env.useMockServices ? mockPromotionService : httpPromotionService
