import { ENDPOINTS } from '@/services/endpoints'
import { deleteRequest, getRequest, postRequest, putRequest } from '@/services/http/apiClient'
import type { CategoryService } from '@/features/categories/services/categoryService'
import type { Category, CategoryInput } from '@/features/categories/types'

// Ready for the FastAPI backend; inactive while mock services are enabled.
export const httpCategoryService: CategoryService = {
  list: () => getRequest<Category[]>(ENDPOINTS.categories.list),
  create: (input) => postRequest<Category, CategoryInput>(ENDPOINTS.categories.list, input),
  update: (id, input) => putRequest<Category, CategoryInput>(ENDPOINTS.categories.detail(id), input),
  remove: (id) => deleteRequest(ENDPOINTS.categories.detail(id)),
  reorder: async (parentId, orderedIds) => {
    await postRequest(ENDPOINTS.categories.reorder, { parentId, orderedIds })
  },
}
