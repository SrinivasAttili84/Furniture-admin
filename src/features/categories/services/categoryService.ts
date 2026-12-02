import type { Category, CategoryInput } from '@/features/categories/types'

export interface CategoryService {
  list(): Promise<Category[]>
  create(input: CategoryInput): Promise<Category>
  update(id: string, input: CategoryInput): Promise<Category>
  remove(id: string): Promise<void>
  reorder(parentId: string | null, orderedIds: string[]): Promise<void>
}
