import type { PurchaseOrderLine, PurchaseOrderStatus, StockStatus } from '@/features/inventory/types'

export const availableUnits = (onHand: number, reserved: number): number => Math.max(0, onHand - reserved)

export function stockStatusFor(available: number, reorderPoint: number): StockStatus {
  if (available <= 0) return 'out'
  if (available <= reorderPoint) return 'low'
  return 'in'
}

export const outstandingQuantity = (line: PurchaseOrderLine): number =>
  Math.max(0, line.quantityOrdered - line.quantityReceived)

export const orderValue = (lines: PurchaseOrderLine[]): number =>
  lines.reduce((total, line) => total + line.quantityOrdered * line.unitCost, 0)

export const isOpenOrder = (status: PurchaseOrderStatus): boolean =>
  status === 'draft' || status === 'sent' || status === 'partially_received'

export const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/
