export interface Category {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string | null
  parentId: string | null
  displayOrder: number
  isActive: boolean
  productCount: number
  createdAt: string
  updatedAt: string
}

export interface CategoryInput {
  name: string
  description: string
  imageUrl: string | null
  parentId: string | null
  displayOrder: number
  isActive: boolean
}
