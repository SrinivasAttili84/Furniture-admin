import { ENDPOINTS } from '@/services/endpoints'
import { deleteRequest, getRequest, patchRequest, postRequest, putRequest } from '@/services/http/apiClient'
import type { Product, ProductInput, ProductListResult, ProductSummary } from '@/features/products/types'
import type { ProductService } from '@/features/products/services/productService'

// Ready for the FastAPI backend; inactive while mock services are enabled.
export const httpProductService: ProductService = {
  list: (query) => getRequest<ProductListResult>(ENDPOINTS.products.list, { ...query }),
  listAll: (query) => getRequest<ProductSummary[]>(ENDPOINTS.products.export, { ...query }),
  get: (id) => getRequest<Product>(ENDPOINTS.products.detail(id)),
  create: (input) => postRequest<Product, ProductInput>(ENDPOINTS.products.list, input),
  update: (id, input) => putRequest<Product, ProductInput>(ENDPOINTS.products.detail(id), input),
  duplicate: (id) => postRequest<Product>(ENDPOINTS.products.duplicate(id)),
  remove: (id) => deleteRequest(ENDPOINTS.products.detail(id)),
  bulkSetActive: async (ids, isActive) => {
    const result = await patchRequest<{ updated: number }>(ENDPOINTS.products.bulkStatus, { ids, isActive })
    return result.updated
  },
  bulkRemove: async (ids) => {
    const result = await postRequest<{ deleted: number }>(ENDPOINTS.products.bulkDelete, { ids })
    return result.deleted
  },
}
