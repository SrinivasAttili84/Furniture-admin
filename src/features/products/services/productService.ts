import type { Product, ProductInput, ProductListQuery, ProductListResult, ProductSummary } from '@/features/products/types'

export type ProductQueryFilters = Omit<ProductListQuery, 'page' | 'pageSize'>

// Service contract shared by the mock and HTTP implementations. Views never import either directly.
export interface ProductService {
  list(query: ProductListQuery): Promise<ProductListResult>
  listAll(query: ProductQueryFilters): Promise<ProductSummary[]>
  get(id: string): Promise<Product>
  create(input: ProductInput): Promise<Product>
  update(id: string, input: ProductInput): Promise<Product>
  duplicate(id: string): Promise<Product>
  remove(id: string): Promise<void>
  bulkSetActive(ids: string[], isActive: boolean): Promise<number>
  bulkRemove(ids: string[]): Promise<number>
}
