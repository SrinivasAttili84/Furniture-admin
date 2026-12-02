import { env } from '@/config/env'
import type { ProductService } from '@/features/products/services/productService'
import { httpProductService } from '@/features/products/services/httpProductService'
import { mockProductService } from '@/features/products/services/mock/mockProductService'

export const productService: ProductService = env.useMockServices ? mockProductService : httpProductService
