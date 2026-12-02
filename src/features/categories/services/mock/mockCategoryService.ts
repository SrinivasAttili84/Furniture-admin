import { STRINGS } from '@/constants/strings'
import type { CategoryService } from '@/features/categories/services/categoryService'
import { createSeedCategories } from '@/features/categories/services/mock/mockCategoryData'
import type { Category, CategoryInput } from '@/features/categories/types'
import { hasChildren } from '@/features/categories/utils/categoryTree'
import { createSeedProducts } from '@/features/products/services/mock/mockProductData'
import { mockApiError } from '@/services/mock/mockApiError'
import { simulateLatency } from '@/services/mock/simulateLatency'

const E = STRINGS.categories.errors

let records: Category[] | null = null
const db = (): Category[] => {
  records ??= createSeedCategories()
  return records
}

const slugify = (name: string): string =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

// Product counts come from the products sample data. They become live when products are linked to categories.
function withProductCounts(categories: Category[]): Category[] {
  const products = createSeedProducts()
  return categories.map((category) => {
    const count = category.parentId === null
      ? products.filter((product) => product.category === category.name).length
      : products.filter((product) => product.subcategory === category.name).length
    return { ...category, productCount: count }
  })
}

function assertValidPlacement(input: CategoryInput, id?: string): void {
  if (input.parentId === null) return
  if (input.parentId === id) throw mockApiError(422, E.parentSelf)
  const parent = db().find((item) => item.id === input.parentId)
  if (!parent) throw mockApiError(404, E.notFound)
  if (parent.parentId !== null) throw mockApiError(422, E.depth)
  if (id && hasChildren(db(), id)) throw mockApiError(422, E.parentHasChildren)
}

function assertUniqueName(input: CategoryInput, id?: string): void {
  const normalized = input.name.trim().toLowerCase()
  const clash = db().some(
    (item) => item.id !== id && item.parentId === input.parentId && item.name.trim().toLowerCase() === normalized,
  )
  if (clash) throw mockApiError(409, E.nameTaken)
}

export const mockCategoryService: CategoryService = {
  async list() {
    await simulateLatency(300)
    return structuredClone(withProductCounts(db()))
  },

  async create(input) {
    await simulateLatency(450)
    assertValidPlacement(input)
    assertUniqueName(input)
    const now = new Date().toISOString()
    const category: Category = {
      id: `cat_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      name: input.name.trim(),
      slug: slugify(input.name),
      description: input.description.trim(),
      imageUrl: input.imageUrl,
      parentId: input.parentId,
      displayOrder: input.displayOrder,
      isActive: input.isActive,
      productCount: 0,
      createdAt: now,
      updatedAt: now,
    }
    records = [...db(), category]
    return structuredClone(category)
  },

  async update(id, input) {
    await simulateLatency(450)
    const existing = db().find((item) => item.id === id)
    if (!existing) throw mockApiError(404, E.notFound)
    assertValidPlacement(input, id)
    assertUniqueName(input, id)
    const updated: Category = {
      ...existing,
      name: input.name.trim(),
      slug: slugify(input.name),
      description: input.description.trim(),
      imageUrl: input.imageUrl,
      parentId: input.parentId,
      displayOrder: input.displayOrder,
      isActive: input.isActive,
      updatedAt: new Date().toISOString(),
    }
    records = db().map((item) => (item.id === id ? updated : item))
    return structuredClone(updated)
  },

  async remove(id) {
    await simulateLatency(350)
    const existing = db().find((item) => item.id === id)
    if (!existing) throw mockApiError(404, E.notFound)
    if (hasChildren(db(), id)) throw mockApiError(409, E.hasChildren)
    const count = withProductCounts([existing])[0].productCount
    if (count > 0) throw mockApiError(409, E.hasProducts(count))
    records = db().filter((item) => item.id !== id)
  },

  async reorder(parentId, orderedIds) {
    await simulateLatency(250)
    const now = new Date().toISOString()
    records = db().map((item) => {
      const position = orderedIds.indexOf(item.id)
      if (item.parentId !== parentId || position === -1) return item
      return { ...item, displayOrder: position + 1, updatedAt: now }
    })
  },
}
