import modernSofaImg from '@/assets/products/modern-sofa.png'
import diningTableImg from '@/assets/products/dining-table.png'
import accentChairImg from '@/assets/products/accent-chair.png'
import bedroomBedImg from '@/assets/products/bedroom-bed.png'
import storageCabinetImg from '@/assets/products/storage-cabinet.png'
import tvUnitImg from '@/assets/products/tv-unit.png'
import type { Product, ProductCategory, ProductDimensions, ProductVariant } from '@/features/products/types'

// Sample catalogue for the mock layer only. Replaced by API responses later.
const DAY_MS = 86_400_000
const NOW = Date.UTC(2026, 11, 2)
const IMAGES = [modernSofaImg, diningTableImg, accentChairImg, bedroomBedImg, storageCabinetImg, tvUnitImg]

type SeedRow = [
  name: string,
  category: ProductCategory,
  subcategory: string,
  originalPrice: number,
  sellingPrice: number,
  stock: number,
  isActive: boolean,
  isFeatured: boolean,
  material: string,
  colour: string,
  daysAgo: number,
]

const SEED_ROWS: SeedRow[] = [
  ['Modern Sofa', 'Living Room', 'Sofas', 99999, 89999, 5, true, true, 'Solid teak frame', 'Charcoal grey', 120],
  ['Dining Table', 'Dining', 'Dining Tables', 79999, 69999, 48, true, true, 'Solid sheesham', 'Honey brown', 95],
  ['Accent Chair', 'Living Room', 'Accent Chairs', 42999, 34999, 36, true, false, 'Beech wood', 'Mustard', 80],
  ['Bedroom Bed', 'Bedroom', 'Beds', 99999, 79999, 14, true, true, 'Engineered oak', 'Natural oak', 60],
  ['Storage Cabinet', 'Storage', 'Cabinets', 59999, 49999, 22, true, false, 'Engineered wood', 'Walnut', 45],
  ['TV Unit', 'Living Room', 'TV Units', 49999, 39999, 9, true, false, 'Mango wood', 'Dark walnut', 30],
  ['Dining Chair', 'Dining', 'Dining Chairs', 10999, 8499, 12, false, false, 'Rubberwood', 'Ivory', 25],
  ['Coffee Table', 'Living Room', 'Coffee Tables', 21999, 18999, 0, false, false, 'Sheesham', 'Natural', 18],
  ['Wardrobe 3-Door', 'Bedroom', 'Wardrobes', 64999, 54999, 7, true, false, 'Engineered wood', 'White oak', 150],
  ['Bedside Table', 'Bedroom', 'Bedside Tables', 9999, 7999, 31, true, false, 'Solid pine', 'Warm white', 14],
  ['Floating Shelf Set', 'Storage', 'Shelving', 4599, 3499, 64, true, false, 'MDF with laminate', 'Teak', 200],
  ['Sideboard', 'Dining', 'Sideboards', 54999, 46999, 11, true, true, 'Sheesham', 'Espresso', 90],
  ['Recliner Armchair', 'Living Room', 'Accent Chairs', 38999, 31999, 0, false, false, 'Top-grain leather', 'Tan', 10],
  ['Chest of Drawers', 'Storage', 'Chest of Drawers', 27999, 23499, 19, true, false, 'Solid acacia', 'Honey', 70],
  ['Queen Storage Bed', 'Bedroom', 'Beds', 87999, 74999, 4, true, true, 'Engineered wood', 'Walnut', 40],
  ['Corner Sofa', 'Living Room', 'Sofas', 129999, 109999, 3, true, false, 'Fabric upholstery', 'Sage green', 55],
  ['Round Dining Table', 'Dining', 'Dining Tables', 64999, 54999, 8, false, false, 'Solid oak', 'Natural', 22],
  ['Bookshelf Tall', 'Storage', 'Shelving', 19999, 15999, 26, true, false, 'Engineered wood', 'Oak', 110],
  ['Nightstand Drawer', 'Bedroom', 'Bedside Tables', 11499, 9499, 0, false, false, 'Solid mango', 'Dark walnut', 5],
  ['Bar Stool', 'Dining', 'Dining Chairs', 7499, 5999, 42, true, false, 'Metal and wood', 'Black', 35],
  ['Media Console', 'Living Room', 'TV Units', 45999, 38999, 6, true, true, 'Oak veneer', 'Light oak', 16],
  ['Shoe Cabinet', 'Storage', 'Cabinets', 16999, 13999, 17, true, false, 'Engineered wood', 'Grey', 65],
  ['Lounge Ottoman', 'Living Room', 'Coffee Tables', 12999, 9999, 23, true, false, 'Fabric upholstery', 'Blush', 28],
  ['Kids Bunk Bed', 'Bedroom', 'Beds', 84999, 69999, 2, true, false, 'Solid pine', 'White', 75],
]

const DIMENSIONS: ProductDimensions[] = [
  { lengthCm: 210, widthCm: 85, heightCm: 80 },
  { lengthCm: 180, widthCm: 90, heightCm: 76 },
  { lengthCm: 75, widthCm: 78, heightCm: 88 },
  { lengthCm: 200, widthCm: 160, heightCm: 105 },
  { lengthCm: 90, widthCm: 40, heightCm: 180 },
  { lengthCm: 150, widthCm: 40, heightCm: 50 },
]

const SKU_PREFIX: Record<ProductCategory, string> = {
  'Living Room': 'LR',
  Dining: 'DN',
  Bedroom: 'BR',
  Storage: 'ST',
}

const MODERN_SOFA_VARIANTS: ProductVariant[] = [
  { id: 'var_sofa_1', sku: 'LR-SOFA-3S-LIN', size: '3-seater', colour: 'Charcoal grey', fabric: 'Linen', finish: '', stock: 3, priceAdjustment: 0 },
  { id: 'var_sofa_2', sku: 'LR-SOFA-3S-VEL', size: '3-seater', colour: 'Charcoal grey', fabric: 'Velvet', finish: '', stock: 2, priceAdjustment: 4000 },
]

function buildProduct(row: SeedRow, index: number): Product {
  const [name, category, subcategory, originalPrice, sellingPrice, stock, isActive, isFeatured, material, colour, daysAgo] = row
  const createdAt = new Date(NOW - daysAgo * DAY_MS).toISOString()
  const sku = `${SKU_PREFIX[category]}-${String(index + 1).padStart(3, '0')}`
  return {
    id: `prd_${index + 1}`,
    name,
    sku,
    description: `${name} crafted in ${material.toLowerCase()} with a ${colour.toLowerCase()} finish. Built for everyday comfort and long use in Indian homes.`,
    category,
    subcategory,
    brand: 'Megonix AI',
    material,
    colour,
    finish: index % 2 === 0 ? 'Matt' : 'Satin',
    dimensions: DIMENSIONS[index % DIMENSIONS.length],
    weightKg: 9 + (index % 9),
    originalPrice,
    sellingPrice,
    gstRate: 18,
    stockQuantity: stock,
    warrantyMonths: 12,
    assemblyInstructions: 'Assembly takes about 30 minutes with a screwdriver. All fittings are included in the box.',
    seoTitle: `${name} | Megonix AI`,
    seoDescription: `Shop the ${name.toLowerCase()} from Megonix AI with free delivery across India.`,
    isFeatured,
    isActive,
    images: [{ id: `img_${index + 1}`, url: IMAGES[index % IMAGES.length], name: `${name}.png` }],
    videos: [],
    variants: index === 0 ? MODERN_SOFA_VARIANTS.map((variant) => ({ ...variant })) : [],
    createdAt,
    updatedAt: createdAt,
  }
}

export function createSeedProducts(): Product[] {
  return SEED_ROWS.map((row, index) => buildProduct(row, index))
}
