import type { ProductOption, PurchaseOrder, Supplier, Warehouse } from '@/features/inventory/types'
import { createSeedProducts } from '@/features/products/services/mock/mockProductData'

// Sample data for the mock layer only. Stock totals agree with the product sample data.
const NOW = Date.UTC(2026, 11, 2)
const DAY_MS = 86_400_000
export const daysAgo = (days: number): string => new Date(NOW - days * DAY_MS).toISOString()

export const SEED_WAREHOUSES: Warehouse[] = [
  { id: 'wh_hyd', code: 'WH-HYD-01', name: 'Main Warehouse', city: 'Hyderabad', state: 'Telangana', type: 'own', capacityUnits: 12000, managerName: 'Ravi Kumar', phone: '+91 40 5550 1101', isActive: true },
  { id: 'wh_blr', code: 'WH-BLR-01', name: 'Regional Warehouse', city: 'Bengaluru', state: 'Karnataka', type: 'regional', capacityUnits: 6000, managerName: 'Meghana Rao', phone: '+91 80 5550 2202', isActive: true },
  { id: 'wh_mum', code: 'WH-MUM-01', name: 'West Zone Hub', city: 'Mumbai', state: 'Maharashtra', type: 'third_party', capacityUnits: 4000, managerName: 'Sameer Joshi', phone: '+91 22 5550 3303', isActive: true },
]

export const SEED_SUPPLIERS: Supplier[] = [
  { id: 'sup_teak', name: 'Teakwood Crafts Pvt Ltd', contactName: 'Arun Menon', email: 'orders@teakwoodcrafts.example', phone: '+91 484 555 0101', gstin: '32AAACT1234A1Z5', city: 'Kochi', state: 'Kerala', leadTimeDays: 21, paymentTerms: 'Net 30', isActive: true },
  { id: 'sup_fabric', name: 'Loom & Lining Textiles', contactName: 'Priya Shah', email: 'sales@loomlining.example', phone: '+91 79 555 0177', gstin: '24AABCL5678B1Z2', city: 'Ahmedabad', state: 'Gujarat', leadTimeDays: 14, paymentTerms: 'Net 45', isActive: true },
  { id: 'sup_steel', name: 'Saranya Metal Works', contactName: 'Karthik S', email: 'supply@saranyametal.example', phone: '+91 422 555 0144', gstin: '33AAECS9012C1Z9', city: 'Coimbatore', state: 'Tamil Nadu', leadTimeDays: 18, paymentTerms: '50% advance, balance on dispatch', isActive: true },
  { id: 'sup_board', name: 'Panorama Boards & Laminates', contactName: 'Neha Kapoor', email: 'orders@panoramaboards.example', phone: '+91 11 555 0166', gstin: '07AAFCP3456D1Z4', city: 'New Delhi', state: 'Delhi', leadTimeDays: 10, paymentTerms: 'Net 30', isActive: true },
  { id: 'sup_rubber', name: 'Malnad Rubberwood Co-op', contactName: 'Suresh Gowda', email: 'info@malnadrubber.example', phone: '+91 8282 555 0133', gstin: '', city: 'Shivamogga', state: 'Karnataka', leadTimeDays: 25, paymentTerms: 'Net 60', isActive: true },
]

export function buildProductOptions(): ProductOption[] {
  return createSeedProducts().map((product) => ({
    id: product.id,
    name: product.name,
    sku: product.sku,
    category: product.category,
    unitCost: Math.round(product.sellingPrice * 0.6),
  }))
}

export const SEED_PURCHASE_ORDER_DEFS: Omit<PurchaseOrder, 'supplierName' | 'warehouseName'>[] = [
  {
    id: 'po_1', poNumber: 'PO-2026-0001', supplierId: 'sup_teak', warehouseId: 'wh_hyd', status: 'cancelled', orderDate: daysAgo(40), expectedDate: daysAgo(20), notes: 'Duplicate of the March order. Cancelled before dispatch.',
    lines: [{ productId: 'prd_dining_table', productName: 'Dining Table', sku: 'DN-002', quantityOrdered: 10, quantityReceived: 0, unitCost: 41000 }],
  },
  {
    id: 'po_2', poNumber: 'PO-2026-0002', supplierId: 'sup_board', warehouseId: 'wh_blr', status: 'sent', orderDate: daysAgo(9), expectedDate: daysAgo(-3), notes: 'Laminate sheets for the storage range.',
    lines: [
      { productId: 'prd_storage_cabinet', productName: 'Storage Cabinet', sku: 'ST-005', quantityOrdered: 15, quantityReceived: 0, unitCost: 29000 },
      { productId: 'prd_tv_unit', productName: 'TV Unit', sku: 'LR-006', quantityOrdered: 12, quantityReceived: 0, unitCost: 23500 },
    ],
  },
  {
    id: 'po_3', poNumber: 'PO-2026-0003', supplierId: 'sup_fabric', warehouseId: 'wh_mum', status: 'sent', orderDate: daysAgo(5), expectedDate: daysAgo(-9), notes: 'Linen and velvet upholstery for the sofa refresh.',
    lines: [{ productId: 'prd_accent_chair', productName: 'Accent Chair', sku: 'LR-003', quantityOrdered: 30, quantityReceived: 0, unitCost: 21000 }],
  },
  {
    id: 'po_4', poNumber: 'PO-2026-0004', supplierId: 'sup_steel', warehouseId: 'wh_hyd', status: 'draft', orderDate: daysAgo(1), expectedDate: null, notes: 'Hardware and fittings for next month.',
    lines: [
      { productId: 'prd_bedroom_bed', productName: 'Bedroom Bed', sku: 'BR-004', quantityOrdered: 20, quantityReceived: 0, unitCost: 47000 },
      { productId: 'prd_dining_chair', productName: 'Dining Chair', sku: 'DN-007', quantityOrdered: 40, quantityReceived: 0, unitCost: 5100 },
    ],
  },
]
