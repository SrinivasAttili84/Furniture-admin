import { STRINGS } from '@/constants/strings'
import type { InventoryService } from '@/features/inventory/services/inventoryService'
import {
  buildSeedState,
  nextId,
  type InventoryState,
  type LevelRecord,
} from '@/features/inventory/services/mock/mockInventoryState'
import type {
  AdjustStockInput,
  DamageInput,
  InventoryTransaction,
  PurchaseOrder,
  PurchaseOrderInput,
  PurchaseOrderLine,
  PurchaseOrderStatus,
  ReceiveInput,
  StockLevelRow,
  StockQuery,
  Supplier,
  SupplierInput,
  TransactionQuery,
  TransactionType,
  TransferStockInput,
  Warehouse,
  WarehouseInput,
  WriteOffInput,
} from '@/features/inventory/types'
import { availableUnits, isOpenOrder, outstandingQuantity, stockStatusFor } from '@/features/inventory/utils/stock'
import { mockApiError } from '@/services/mock/mockApiError'
import { simulateLatency } from '@/services/mock/simulateLatency'

const E = STRINGS.inventory.errors
const DEFAULT_REORDER_POINT = 10

// In-memory state. Changes last for the browser session only, like the other mock services.
let state: InventoryState | null = null
const db = (): InventoryState => {
  state ??= buildSeedState()
  return state
}
const update = (patch: Partial<InventoryState>): void => {
  state = { ...db(), ...patch }
}

const warehouseById = (id: string): Warehouse => {
  const warehouse = db().warehouses.find((item) => item.id === id)
  if (!warehouse) throw mockApiError(404, E.notFound)
  return warehouse
}

const assertWarehouseActive = (id: string): void => {
  if (!warehouseById(id).isActive) throw mockApiError(422, E.warehouseInactive)
}

const levelOf = (productId: string, warehouseId: string): LevelRecord | undefined =>
  db().levels.find((item) => item.productId === productId && item.warehouseId === warehouseId)

const levelOrEmpty = (productId: string, warehouseId: string): LevelRecord =>
  levelOf(productId, warehouseId) ?? {
    productId,
    warehouseId,
    onHand: 0,
    reserved: 0,
    damaged: 0,
    reorderPoint: DEFAULT_REORDER_POINT,
  }

const putLevel = (record: LevelRecord): void => {
  const others = db().levels.filter(
    (item) => !(item.productId === record.productId && item.warehouseId === record.warehouseId),
  )
  update({ levels: [...others, record] })
}

const assertAvailable = (level: LevelRecord, quantity: number): void => {
  const available = availableUnits(level.onHand, level.reserved)
  if (quantity > available) throw mockApiError(422, E.insufficient(available))
}

const referenceFor = (prefix: string): string => `${prefix}-${Date.now().toString(36).toUpperCase()}`

function recordTransaction(
  type: TransactionType,
  productId: string,
  warehouseId: string,
  quantityChange: number,
  reference: string,
  note: string,
): void {
  const product = db().products.find((item) => item.id === productId)
  if (!product) throw mockApiError(404, E.notFound)
  const warehouse = warehouseById(warehouseId)
  const entry: InventoryTransaction = {
    id: nextId('txn'),
    occurredAt: new Date().toISOString(),
    type,
    productId,
    productName: product.name,
    sku: product.sku,
    warehouseId,
    warehouseName: warehouse.name,
    quantityChange,
    reference,
    note,
  }
  update({ transactions: [entry, ...db().transactions] })
}

function toStockRow(level: LevelRecord): StockLevelRow | null {
  const product = db().products.find((item) => item.id === level.productId)
  const warehouse = db().warehouses.find((item) => item.id === level.warehouseId)
  if (!product || !warehouse) return null
  const available = availableUnits(level.onHand, level.reserved)
  return {
    key: `${level.productId}:${level.warehouseId}`,
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    category: product.category,
    warehouseId: warehouse.id,
    warehouseName: warehouse.name,
    warehouseCode: warehouse.code,
    onHand: level.onHand,
    reserved: level.reserved,
    available,
    damaged: level.damaged,
    reorderPoint: level.reorderPoint,
    status: stockStatusFor(available, level.reorderPoint),
  }
}

// Names are read from the current records, so a renamed warehouse or supplier shows everywhere.
const supplierName = (id: string): string => db().suppliers.find((item) => item.id === id)?.name ?? ''

function purchaseOrderView(order: PurchaseOrder): PurchaseOrder {
  return { ...order, supplierName: supplierName(order.supplierId), warehouseName: warehouseById(order.warehouseId).name }
}

function statusAfterReceipt(lines: PurchaseOrderLine[]): PurchaseOrderStatus {
  const allReceived = lines.every((line) => outstandingQuantity(line) === 0)
  if (allReceived) return 'received'
  const anyReceived = lines.some((line) => line.quantityReceived > 0)
  return anyReceived ? 'partially_received' : 'sent'
}

export const mockInventoryService: InventoryService = {
  async listWarehouses() {
    await simulateLatency(300)
    return structuredClone(db().warehouses)
  },

  async saveWarehouse(id, input: WarehouseInput) {
    await simulateLatency(400)
    const code = input.code.trim().toUpperCase()
    const clash = db().warehouses.some((item) => item.code === code && item.id !== id)
    if (clash) throw mockApiError(409, E.duplicateCode)
    if (id) {
      const existing = warehouseById(id)
      const holdsStock = db().levels.some(
        (level) => level.warehouseId === id && level.onHand + level.damaged > 0,
      )
      if (existing.isActive && !input.isActive && holdsStock) throw mockApiError(422, E.warehouseHasStock)
      const updated: Warehouse = { ...existing, ...input, code }
      update({ warehouses: db().warehouses.map((item) => (item.id === id ? updated : item)) })
      return structuredClone(updated)
    }
    const created: Warehouse = { ...input, code, id: nextId('wh') }
    update({ warehouses: [...db().warehouses, created] })
    return structuredClone(created)
  },

  async listStockLevels(query: StockQuery) {
    await simulateLatency(350)
    const term = query.search.trim().toLowerCase()
    const rows = db().levels
      .map(toStockRow)
      .filter((row): row is StockLevelRow => row !== null)
      .filter((row) => query.warehouseId === 'all' || row.warehouseId === query.warehouseId)
      .filter((row) => query.status === 'all' || row.status === query.status)
      .filter((row) => query.category === 'all' || row.category === query.category)
      .filter((row) => !term || `${row.productName} ${row.sku} ${row.category}`.toLowerCase().includes(term))
    return structuredClone(rows.sort((a, b) => a.productName.localeCompare(b.productName) || a.warehouseCode.localeCompare(b.warehouseCode)))
  },

  async listTransactions(query: TransactionQuery) {
    await simulateLatency(350)
    const term = query.search.trim().toLowerCase()
    const rows = db().transactions
      .filter((item) => query.type === 'all' || item.type === query.type)
      .filter((item) => query.warehouseId === 'all' || item.warehouseId === query.warehouseId)
      .filter((item) => !term || `${item.productName} ${item.sku} ${item.reference}`.toLowerCase().includes(term))
      .map((item) => ({ ...item, warehouseName: warehouseById(item.warehouseId).name }))
    return structuredClone(rows.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)))
  },

  async listProductOptions() {
    await simulateLatency(150)
    return structuredClone(db().products)
  },

  async adjustStock(input: AdjustStockInput) {
    await simulateLatency(400)
    assertWarehouseActive(input.warehouseId)
    const level = levelOrEmpty(input.productId, input.warehouseId)
    const delta = input.direction === 'increase' ? input.quantity : -input.quantity
    if (delta < 0) assertAvailable(level, -delta)
    putLevel({ ...level, onHand: level.onHand + delta })
    recordTransaction(
      delta > 0 ? 'adjustment_increase' : 'adjustment_decrease',
      input.productId,
      input.warehouseId,
      delta,
      referenceFor('ADJ'),
      input.note || input.reason,
    )
  },

  async transferStock(input: TransferStockInput) {
    await simulateLatency(450)
    if (input.fromWarehouseId === input.toWarehouseId) throw mockApiError(422, E.sameWarehouse)
    assertWarehouseActive(input.fromWarehouseId)
    assertWarehouseActive(input.toWarehouseId)
    const from = levelOrEmpty(input.productId, input.fromWarehouseId)
    assertAvailable(from, input.quantity)
    const to = levelOrEmpty(input.productId, input.toWarehouseId)
    putLevel({ ...from, onHand: from.onHand - input.quantity })
    putLevel({ ...to, onHand: to.onHand + input.quantity })
    const reference = referenceFor('TRF')
    recordTransaction('transfer_out', input.productId, input.fromWarehouseId, -input.quantity, reference, input.note || 'Transfer out')
    recordTransaction('transfer_in', input.productId, input.toWarehouseId, input.quantity, reference, input.note || 'Transfer in')
  },

  async reportDamage(input: DamageInput) {
    await simulateLatency(400)
    assertWarehouseActive(input.warehouseId)
    const level = levelOrEmpty(input.productId, input.warehouseId)
    assertAvailable(level, input.quantity)
    putLevel({ ...level, onHand: level.onHand - input.quantity, damaged: level.damaged + input.quantity })
    recordTransaction('damage', input.productId, input.warehouseId, -input.quantity, referenceFor('DMG'), input.note || input.cause)
  },

  async writeOffDamage(input: WriteOffInput) {
    await simulateLatency(400)
    const level = levelOf(input.productId, input.warehouseId)
    const damaged = level?.damaged ?? 0
    if (!level || input.quantity > damaged) throw mockApiError(422, E.damagedShort(damaged))
    putLevel({ ...level, damaged: level.damaged - input.quantity })
    // Damaged units already left sellable stock, so the sellable ledger change is zero.
    recordTransaction(
      'damage_write_off',
      input.productId,
      input.warehouseId,
      0,
      referenceFor('WO'),
      input.note || `${input.quantity} damaged units written off`,
    )
  },

  async listSuppliers() {
    await simulateLatency(300)
    return structuredClone(db().suppliers)
  },

  async saveSupplier(id, input: SupplierInput) {
    await simulateLatency(400)
    const gstin = input.gstin.trim().toUpperCase()
    if (gstin && db().some((item) => item.gstin === gstin && item.id !== id)) {
      throw mockApiError(409, E.duplicateGstin)
    }
    const normalized = { ...input, gstin, email: input.email.trim().toLowerCase() }
    if (id) {
      const existing = db().find((item) => item.id === id)
      if (!existing) throw mockApiError(404, E.notFound)
      const updated: Supplier = { ...existing, ...normalized }
      update({ suppliers: db().suppliers.map((item) => (item.id === id ? updated : item)) })
      return structuredClone(updated)
    }
    const created: Supplier = { ...normalized, id: nextId('sup') }
    update({ suppliers: [...db().suppliers, created] })
    return structuredClone(created)
  },

  async removeSupplier(id) {
    await simulateLatency(350)
    const hasOpen = db().purchaseOrders.some((order) => order.supplierId === id && isOpenOrder(order.status))
    if (hasOpen) throw mockApiError(409, E.supplierHasOpenOrders)
    update({ suppliers: db().suppliers.filter((item) => item.id !== id) })
  },

  async listPurchaseOrders() {
    await simulateLatency(350)
    const orders = [...db().purchaseOrders].sort((a, b) => b.poNumber.localeCompare(a.poNumber))
    return structuredClone(orders.map(purchaseOrderView))
  },

  async createPurchaseOrder(input: PurchaseOrderInput) {
    await simulateLatency(450)
    const supplier = db().suppliers.find((item) => item.id === input.supplierId)
    if (!supplier) throw mockApiError(404, E.notFound)
    if (!supplier.isActive) throw mockApiError(422, E.supplierInactive)
    assertWarehouseActive(input.warehouseId)
    const lines: PurchaseOrderLine[] = input.lines.map((line) => {
      const product = db().products.find((item) => item.id === line.productId)
      if (!product) throw mockApiError(404, E.notFound)
      return {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantityOrdered: line.quantityOrdered,
        quantityReceived: 0,
        unitCost: line.unitCost,
      }
    })
    const order: PurchaseOrder = {
      id: nextId('po'),
      poNumber: `PO-2026-${String(db().purchaseOrders.length + 1).padStart(4, '0')}`,
      supplierId: supplier.id,
      supplierName: supplier.name,
      warehouseId: input.warehouseId,
      warehouseName: warehouseById(input.warehouseId).name,
      status: 'draft',
      orderDate: new Date().toISOString(),
      expectedDate: input.expectedDate,
      notes: input.notes,
      lines,
    }
    update({ purchaseOrders: [order, ...db().purchaseOrders] })
    return structuredClone(purchaseOrderView(order))
  },

  async sendPurchaseOrder(id) {
    await simulateLatency(300)
    const order = db().purchaseOrders.find((item) => item.id === id)
    if (!order) throw mockApiError(404, E.notFound)
    if (order.status !== 'draft') throw mockApiError(422, E.poNotSendable)
    update({ purchaseOrders: db().purchaseOrders.map((item) => (item.id === id ? { ...item, status: 'sent' } : item)) })
  },

  async cancelPurchaseOrder(id) {
    await simulateLatency(300)
    const order = db().purchaseOrders.find((item) => item.id === id)
    if (!order) throw mockApiError(404, E.notFound)
    if (order.status !== 'draft' && order.status !== 'sent') throw mockApiError(422, E.poNotCancellable)
    update({ purchaseOrders: db().purchaseOrders.map((item) => (item.id === id ? { ...item, status: 'cancelled' } : item)) })
  },

  async receivePurchaseOrder(id, input: ReceiveInput) {
    await simulateLatency(450)
    const order = db().purchaseOrders.find((item) => item.id === id)
    if (!order) throw mockApiError(404, E.notFound)
    if (order.status !== 'sent' && order.status !== 'partially_received') throw mockApiError(422, E.poNotReceivable)
    const requested = input.lines.filter((line) => line.quantity > 0)
    if (requested.length === 0) throw mockApiError(422, E.receiveNothing)
    for (const entry of requested) {
      const line = order.lines.find((item) => item.productId === entry.productId)
      if (!line || entry.quantity > outstandingQuantity(line)) throw mockApiError(422, E.receiveTooMany)
    }
    for (const entry of requested) {
      const level = levelOrEmpty(entry.productId, order.warehouseId)
      putLevel({ ...level, onHand: level.onHand + entry.quantity })
      recordTransaction('purchase_receipt', entry.productId, order.warehouseId, entry.quantity, order.poNumber, `Received against ${order.poNumber}`)
    }
    const lines = order.lines.map((line) => {
      const entry = requested.find((item) => item.productId === line.productId)
      return entry ? { ...line, quantityReceived: line.quantityReceived + entry.quantity } : line
    })
    const status: PurchaseOrderStatus = statusAfterReceipt(lines)
    update({ purchaseOrders: db().purchaseOrders.map((item) => (item.id === id ? { ...item, lines, status } : item)) })
  },
}
