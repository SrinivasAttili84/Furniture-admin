import modernSofaImg from '@/assets/products/modern-sofa.png'
import diningTableImg from '@/assets/products/dining-table.png'
import bedroomBedImg from '@/assets/products/bedroom-bed.png'
import storageCabinetImg from '@/assets/products/storage-cabinet.png'
import type { Category } from '@/features/categories/types'

const NOW = Date.UTC(2026, 11, 2)
const DAY_MS = 86_400_000

interface SeedCategory {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string | null
  parentId: string | null
  displayOrder: number
  isActive: boolean
}

const SEED: SeedCategory[] = [
  { id: 'cat_living', name: 'Living Room', slug: 'living-room', description: 'Sofas, chairs and media units for the lounge.', imageUrl: modernSofaImg, parentId: null, displayOrder: 1, isActive: true },
  { id: 'cat_dining', name: 'Dining', slug: 'dining', description: 'Tables, chairs and sideboards for family meals.', imageUrl: diningTableImg, parentId: null, displayOrder: 2, isActive: true },
  { id: 'cat_bedroom', name: 'Bedroom', slug: 'bedroom', description: 'Beds, wardrobes and bedside storage.', imageUrl: bedroomBedImg, parentId: null, displayOrder: 3, isActive: true },
  { id: 'cat_storage', name: 'Storage', slug: 'storage', description: 'Cabinets, shelves and organisers for every room.', imageUrl: storageCabinetImg, parentId: null, displayOrder: 4, isActive: true },
  { id: 'cat_sofas', name: 'Sofas', slug: 'sofas', description: 'Three-seater, corner and modular sofas.', imageUrl: null, parentId: 'cat_living', displayOrder: 1, isActive: true },
  { id: 'cat_accent_chairs', name: 'Accent Chairs', slug: 'accent-chairs', description: 'Statement chairs and recliners.', imageUrl: null, parentId: 'cat_living', displayOrder: 2, isActive: true },
  { id: 'cat_tv_units', name: 'TV Units', slug: 'tv-units', description: 'Media consoles and TV stands.', imageUrl: null, parentId: 'cat_living', displayOrder: 3, isActive: true },
  { id: 'cat_coffee_tables', name: 'Coffee Tables', slug: 'coffee-tables', description: 'Centre tables and ottomans.', imageUrl: null, parentId: 'cat_living', displayOrder: 4, isActive: false },
  { id: 'cat_dining_tables', name: 'Dining Tables', slug: 'dining-tables', description: 'Solid wood dining tables for four to eight.', imageUrl: null, parentId: 'cat_dining', displayOrder: 1, isActive: true },
  { id: 'cat_dining_chairs', name: 'Dining Chairs', slug: 'dining-chairs', description: 'Chairs and bar stools.', imageUrl: null, parentId: 'cat_dining', displayOrder: 2, isActive: true },
  { id: 'cat_sideboards', name: 'Sideboards', slug: 'sideboards', description: 'Serving units with storage.', imageUrl: null, parentId: 'cat_dining', displayOrder: 3, isActive: true },
  { id: 'cat_beds', name: 'Beds', slug: 'beds', description: 'Queen, king and kids beds.', imageUrl: null, parentId: 'cat_bedroom', displayOrder: 1, isActive: true },
  { id: 'cat_wardrobes', name: 'Wardrobes', slug: 'wardrobes', description: 'Sliding and hinged wardrobes.', imageUrl: null, parentId: 'cat_bedroom', displayOrder: 2, isActive: true },
  { id: 'cat_bedside', name: 'Bedside Tables', slug: 'bedside-tables', description: 'Nightstands with drawers.', imageUrl: null, parentId: 'cat_bedroom', displayOrder: 3, isActive: true },
  { id: 'cat_cabinets', name: 'Cabinets', slug: 'cabinets', description: 'Closed storage cabinets.', imageUrl: null, parentId: 'cat_storage', displayOrder: 1, isActive: true },
  { id: 'cat_shelving', name: 'Shelving', slug: 'shelving', description: 'Open shelves and bookcases.', imageUrl: null, parentId: 'cat_storage', displayOrder: 2, isActive: true },
  { id: 'cat_chests', name: 'Chest of Drawers', slug: 'chest-of-drawers', description: 'Drawer chests for bedrooms and hallways.', imageUrl: null, parentId: 'cat_storage', displayOrder: 3, isActive: true },
]

export function createSeedCategories(): Category[] {
  return SEED.map((item, index) => {
    const createdAt = new Date(NOW - (120 - index * 5) * DAY_MS).toISOString()
    return { ...item, productCount: 0, createdAt, updatedAt: createdAt }
  })
}
