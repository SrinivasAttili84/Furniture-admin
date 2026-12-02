import type {
  InventoryTransaction,
  ProductOption,
  PurchaseOrder,
  Supplier,
  TransactionType,
  Warehouse,
} from '@/features/inventory/types'
import { createSeedProducts } from '@/features/products/services/mock/mockProductData'
import {
  buildProductOptions,
  daysAgo,
  SEED_PURCHASE_ORDER_DEFS,
  SEED_SUPPLIERS,
  SEED_WAREHOUSES,
} from '@/features/inventory/services/mock/mockInventoryData'

// Ledger rule: onHand + damaged always equals the physical units that have entered and not left.
export interface LevelRecord {
  productId: string
  warehouseId: string
  onHand: number
  reserved: number
  damaged: number
  reorderPoint: number
}

export interface InventoryState {
  warehouses: Warehouse[]
  suppliers: Supplier[]
  levels: LevelRecord[]
  transactions: InventoryTransaction[]
  purchaseOrders: PurchaseOrder[]
  products: ProductOption[]
}

let counter = 0
const nextId = (prefix: string): string => {
  counter += 1
  return `${prefix}_${Date.now().toString(36)}${counter}`
}

export function buildSeedState(): InventoryState {
  const products = buildProductOptions()
  const seedProducts = createSeedProducts()
  const levels: LevelRecord[] = []
  const transactions: InventoryTransaction[] = []
  const warehouseIds = SEED_WAREHOUSES.map((item) => item.id)
  const warehouseName = (id: string) => SEED_WAREHOUSES.find((item) => item.id === id)?.name ?? ''
  const productName = (id: string) => products.find((item) => item.id === id)

  seedProducts.forEach((product, index) => {
    const stock = product.stockQuantity
    const primaryId = warehouseIds[index % warehouseIds.length]
    const secondaryId = warehouseIds[(index + 1) % warehouseIds.length]
    const splitToSecondary = index % 4 === 0 && stock >= 4
    const secondaryQty = splitToSecondary ? Math.floor(stock * 0.3) : 0
    const primaryQty = stock - secondaryQty
    const reserved = Math.min(primaryQty, Math.floor(primaryQty * 0.15))
    const damaged = index % 5 === 2 ? 2 : 0
    const sold = index < 10 ? 3 : 0
    const reorderPoint = index % 3 === 0 ? 15 : 10
    const meta = productName(product.id)
    if (!meta) return

    levels.push({ productId: product.id, warehouseId: primaryId, onHand: primaryQty, reserved, damaged, reorderPoint })
    if (secondaryQty > 0) {
      levels.push({ productId: product.id, warehouseId: secondaryId, onHand: secondaryQty, reserved: 0, damaged: 0, reorderPoint })
    }

    // Opening receipt is sized so the ledger replays to the on-hand balances above.
    const receiptQty = primaryQty + sold + secondaryQty + damaged
    const base = { productId: product.id, productName: meta.name, sku: meta.sku }
    const age = 110 - index * 3
    transactions.push({ id: nextId('txn'), occurredAt: daysAgo(age), type: 'purchase_receipt', ...base, warehouseId: primaryId, warehouseName: warehouseName(primaryId), quantityChange: receiptQty, reference: `GRN-${1000 + index}`, note: 'Opening stock received' })
    if (sold > 0) {
      transactions.push({ id: nextId('txn'), occurredAt: daysAgo(age - 40), type: 'sale', ...base, warehouseId: primaryId, warehouseName: warehouseName(primaryId), quantityChange: -sold, reference: `ORD-${2000 + index}`, note: 'Customer order dispatched' })
    }
    if (secondaryQty > 0) {
      const reference = `TRF-${3000 + index}`
      transactions.push({ id: nextId('txn'), occurredAt: daysAgo(age - 60), type: 'transfer_out', ...base, warehouseId: primaryId, warehouseName: warehouseName(primaryId), quantityChange: -secondaryQty, reference, note: 'Rebalancing to regional stock' })
      transactions.push({ id: nextId('txn'), occurredAt: daysAgo(age - 60), type: 'transfer_in', ...base, warehouseId: secondaryId, warehouseName: warehouseName(secondaryId), quantityChange: secondaryQty, reference, note: 'Rebalancing from main warehouse' })
    }
    if (damaged > 0) {
      transactions.push({ id: nextId('txn'), occurredAt: daysAgo(age - 20), type: 'damage', ...base, warehouseId: primaryId, warehouseName: warehouseName(primaryId), quantityChange: -damaged, reference: `DMG-${4000 + index}`, note: 'Chipped during handling' })
    }
  })

  const supplierName = (id: string) => SEED_SUPPLIERS.find((item) => item.id === id)?.name ?? ''
  const purchaseOrders: PurchaseOrder[] = SEED_PURCHASE_ORDER_DEFS.map((order) => ({
    ...order,
    supplierName: supplierName(order.supplierId),
    warehouseName: warehouseName(order.warehouseId),
  }))

  return {
    warehouses: SEED_WAREHOUSES.map((item) => ({ ...item })),
    suppliers: SEED_SUPPLIERS.map((item) => ({ ...item })),
    levels,
    transactions,
    purchaseOrders,
    products,
  }
}

export { nextId }
export type { TransactionType }
