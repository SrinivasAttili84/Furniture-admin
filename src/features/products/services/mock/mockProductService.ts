import { STRINGS } from '@/constants/strings'
import { createSeedProducts } from '@/features/products/services/mock/mockProductData'
import type { ProductService, ProductQueryFilters } from '@/features/products/services/productService'
import type {
  Product,
  ProductInput,
  ProductListQuery,
  ProductListResult,
  ProductSortKey,
  ProductSummary,
} from '@/features/products/types'
import { createLocalId } from '@/features/products/utils/productMappers'
import { mockApiError } from '@/services/mock/mockApiError'
import { simulateLatency } from '@/services/mock/simulateLatency'

// In-memory store. Changes last for the browser session only, like the other mock services.
let records: Product[] | null = null

const db = (): Product[] => {
  records ??= createSeedProducts()
  return records
}

const findOrThrow = (id: string): Product => {
  const product = db().find((item) => item.id === id)
  if (!product) throw mockApiError(404, STRINGS.products.errors.notFound)
  return product
}

const assertSkuAvailable = (sku: string, exceptId?: string): void => {
  const normalized = sku.toUpperCase()
  const taken = db().some((item) => item.sku.toUpperCase() === normalized && item.id !== exceptId)
  if (taken) throw mockApiError(409, STRINGS.products.errors.skuTaken)
}

const nextAvailableSku = (base: string): string => {
  let candidate = base
  let counter = 2
  while (db().some((item) => item.sku.toUpperCase() === candidate.toUpperCase())) {
    candidate = `${base}-${counter}`
    counter += 1
  }
  return candidate
}

const toSummary = (product: Product): ProductSummary => ({
  id: product.id,
  name: product.name,
  sku: product.sku,
  category: product.category,
  subcategory: product.subcategory,
  sellingPrice: product.sellingPrice,
  originalPrice: product.originalPrice,
  stockQuantity: product.stockQuantity,
  isActive: product.isActive,
  isFeatured: product.isFeatured,
  createdAt: product.createdAt,
  thumbnail: product.images[0]?.url ?? null,
  imageCount: product.images.length,
})

const SORTERS: Record<ProductSortKey, (a: Product, b: Product) => number> = {
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt),
  'name-asc': (a, b) => a.name.localeCompare(b.name),
  'name-desc': (a, b) => b.name.localeCompare(a.name),
  'price-asc': (a, b) => a.sellingPrice - b.sellingPrice,
  'price-desc': (a, b) => b.sellingPrice - a.sellingPrice,
  'stock-asc': (a, b) => a.stockQuantity - b.stockQuantity,
  'stock-desc': (a, b) => b.stockQuantity - a.stockQuantity,
}

const filterAndSort = (query: ProductQueryFilters): Product[] => {
  const term = query.search.trim().toLowerCase()
  return db()
    .filter((product) => {
      if (query.category !== 'all' && product.category !== query.category) return false
      if (query.status === 'published' && !product.isActive) return false
      if (query.status === 'unpublished' && product.isActive) return false
      if (!term) return true
      return `${product.name} ${product.sku} ${product.subcategory} ${product.brand}`.toLowerCase().includes(term)
    })
    .sort(SORTERS[query.sort])
}

const nowIso = (): string => new Date().toISOString()

export const mockProductService: ProductService = {
  async list(query: ProductListQuery): Promise<ProductListResult> {
    await simulateLatency(350)
    const rows = filterAndSort(query)
    const start = (query.page - 1) * query.pageSize
    return {
      items: rows.slice(start, start + query.pageSize).map(toSummary),
      total: rows.length,
      page: query.page,
      pageSize: query.pageSize,
    }
  },

  async listAll(query: ProductQueryFilters): Promise<ProductSummary[]> {
    await simulateLatency(300)
    return filterAndSort(query).map(toSummary)
  },

  async get(id: string): Promise<Product> {
    await simulateLatency(250)
    return structuredClone(findOrThrow(id))
  },

  async create(input: ProductInput): Promise<Product> {
    await simulateLatency(500)
    assertSkuAvailable(input.sku)
    const now = nowIso()
    const product: Product = {
      ...structuredClone(input),
      id: createLocalId('prd'),
      createdAt: now,
      updatedAt: now,
    }
    records = [product, ...db()]
    return structuredClone(product)
  },

  async update(id: string, input: ProductInput): Promise<Product> {
    await simulateLatency(500)
    const existing = findOrThrow(id)
    assertSkuAvailable(input.sku, id)
    const updated: Product = { ...structuredClone(input), id, createdAt: existing.createdAt, updatedAt: nowIso() }
    records = db().map((item) => (item.id === id ? updated : item))
    return structuredClone(updated)
  },

  async duplicate(id: string): Promise<Product> {
    await simulateLatency(400)
    const source = findOrThrow(id)
    const now = nowIso()
    const copy: Product = {
      ...structuredClone(source),
      id: createLocalId('prd'),
      name: `${source.name} (Copy)`,
      sku: nextAvailableSku(`${source.sku}-COPY`),
      isActive: false,
      isFeatured: false,
      createdAt: now,
      updatedAt: now,
      images: source.images.map((image) => ({ ...image, id: createLocalId('img') })),
      videos: source.videos.map((video) => ({ ...video, id: createLocalId('vid') })),
      variants: source.variants.map((variant) => ({
        ...variant,
        id: createLocalId('var'),
        sku: `${variant.sku}-COPY`,
      })),
    }
    records = [copy, ...db()]
    return structuredClone(copy)
  },

  async remove(id: string): Promise<void> {
    await simulateLatency(300)
    findOrThrow(id)
    records = db().filter((item) => item.id !== id)
  },

  async bulkSetActive(ids: string[], isActive: boolean): Promise<number> {
    await simulateLatency(400)
    const now = nowIso()
    const matched = db().filter((item) => ids.includes(item.id)).length
    records = db().map((item) => (ids.includes(item.id) ? { ...item, isActive, updatedAt: now } : item))
    return matched
  },

  async bulkRemove(ids: string[]): Promise<number> {
    await simulateLatency(500)
    const matched = db().filter((item) => ids.includes(item.id)).length
    records = db().filter((item) => !ids.includes(item.id))
    return matched
  },
}
