export const WAREHOUSE_TYPES = ['own', 'regional', 'third_party'] as const
export type WarehouseType = (typeof WAREHOUSE_TYPES)[number]

export interface Warehouse {
  id: string
  code: string
  name: string
  city: string
  state: string
  type: WarehouseType
  capacityUnits: number
  managerName: string
  phone: string
  isActive: boolean
}

export interface Supplier {
  id: string
  name: string
  contactName: string
  email: string
  phone: string
  gstin: string
  city: string
  state: string
  leadTimeDays: number
  paymentTerms: string
  isActive: boolean
}

export type StockStatus = 'in' | 'low' | 'out'

export interface StockLevelRow {
  key: string
  productId: string
  productName: string
  sku: string
  category: string
  warehouseId: string
  warehouseName: string
  warehouseCode: string
  onHand: number
  reserved: number
  available: number
  damaged: number
  reorderPoint: number
  status: StockStatus
}

export const TRANSACTION_TYPES = [
  'purchase_receipt',
  'sale',
  'adjustment_increase',
  'adjustment_decrease',
  'transfer_out',
  'transfer_in',
  'damage',
  'damage_write_off',
] as const
export type TransactionType = (typeof TRANSACTION_TYPES)[number]

export interface InventoryTransaction {
  id: string
  occurredAt: string
  type: TransactionType
  productId: string
  productName: string
  sku: string
  warehouseId: string
  warehouseName: string
  quantityChange: number
  reference: string
  note: string
}

export type PurchaseOrderStatus = 'draft' | 'sent' | 'partially_received' | 'received' | 'cancelled'

export interface PurchaseOrderLine {
  productId: string
  productName: string
  sku: string
  quantityOrdered: number
  quantityReceived: number
  unitCost: number
}

export interface PurchaseOrder {
  id: string
  poNumber: string
  supplierId: string
  supplierName: string
  warehouseId: string
  warehouseName: string
  status: PurchaseOrderStatus
  orderDate: string
  expectedDate: string | null
  notes: string
  lines: PurchaseOrderLine[]
}

export interface ProductOption {
  id: string
  name: string
  sku: string
  category: string
  unitCost: number
}

export const ADJUSTMENT_REASONS = ['count_correction', 'found_stock', 'lost_stock', 'theft', 'other'] as const
export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number]

export const DAMAGE_CAUSES = ['handling', 'transit', 'manufacturing', 'storage', 'other'] as const
export type DamageCause = (typeof DAMAGE_CAUSES)[number]

export interface AdjustStockInput {
  productId: string
  warehouseId: string
  direction: 'increase' | 'decrease'
  quantity: number
  reason: AdjustmentReason
  note: string
}

export interface TransferStockInput {
  productId: string
  fromWarehouseId: string
  toWarehouseId: string
  quantity: number
  note: string
}

export interface DamageInput {
  productId: string
  warehouseId: string
  quantity: number
  cause: DamageCause
  note: string
}

export interface WriteOffInput {
  productId: string
  warehouseId: string
  quantity: number
  note: string
}

export interface WarehouseInput {
  code: string
  name: string
  city: string
  state: string
  type: WarehouseType
  capacityUnits: number
  managerName: string
  phone: string
  isActive: boolean
}

export type SupplierInput = Omit<Supplier, 'id'>

export interface PurchaseOrderInput {
  supplierId: string
  warehouseId: string
  expectedDate: string | null
  notes: string
  lines: { productId: string; quantityOrdered: number; unitCost: number }[]
}

export interface ReceiveInput {
  lines: { productId: string; quantity: number }[]
}

export interface StockQuery {
  search: string
  warehouseId: string | 'all'
  status: StockStatus | 'all'
  category: string | 'all'
}

export interface TransactionQuery {
  search: string
  type: TransactionType | 'all'
  warehouseId: string | 'all'
}
