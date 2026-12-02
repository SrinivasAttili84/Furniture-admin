import { env } from '@/config/env'
import type { CategoryService } from '@/features/categories/services/categoryService'
import { httpCategoryService } from '@/features/categories/services/httpCategoryService'
import { mockCategoryService } from '@/features/categories/services/mock/mockCategoryService'

export const categoryService: CategoryService = env.useMockServices ? mockCategoryService : httpCategoryService
