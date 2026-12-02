import { z } from 'zod'
import { STRINGS } from '@/constants/strings'
import { ADJUSTMENT_REASONS, DAMAGE_CAUSES, WAREHOUSE_TYPES } from '@/features/inventory/types'
import { GSTIN_PATTERN } from '@/features/inventory/utils/stock'

const V = STRINGS.inventory.validation
const quantity = z.number({ error: V.quantity }).int(V.quantity).min(1, V.quantity)
const money = z.number({ error: V.price }).positive(V.price)
const text = z.string().trim().max(300)

// Numeric fields start as NaN until filled, so each one carries its own message.
export const adjustFormSchema = z.object({
  productId: z.string().min(1, V.required),
  warehouseId: z.string().min(1, V.required),
  direction: z.enum(['increase', 'decrease']),
  quantity,
  reason: z.enum(ADJUSTMENT_REASONS),
  note: text,
})

export const transferFormSchema = z
  .object({
    productId: z.string().min(1, V.required),
    fromWarehouseId: z.string().min(1, V.required),
    toWarehouseId: z.string().min(1, V.required),
    quantity,
    note: text,
  })
  .refine((data) => data.fromWarehouseId !== data.toWarehouseId, { message: V.sameWarehouse, path: ['toWarehouseId'] })

export const damageFormSchema = z.object({
  productId: z.string().min(1, V.required),
  warehouseId: z.string().min(1, V.required),
  quantity,
  cause: z.enum(DAMAGE_CAUSES),
  note: text,
})

export const writeOffFormSchema = z.object({ quantity, note: text })

export const warehouseFormSchema = z.object({
  code: z.string().trim().min(3, V.code).max(20, V.code).regex(/^[A-Za-z0-9-]+$/, V.code),
  name: z.string().trim().min(2, V.required).max(80),
  city: z.string().trim().min(2, V.required).max(60),
  state: z.string().trim().min(2, V.required).max(60),
  type: z.enum(WAREHOUSE_TYPES),
  capacityUnits: z.number({ error: V.capacity }).int(V.capacity).min(1, V.capacity).max(1_000_000, V.capacity),
  managerName: z.string().trim().min(2, V.required).max(80),
  phone: z.string().trim().min(7, V.phone).max(20, V.phone),
  isActive: z.boolean(),
})

export const supplierFormSchema = z.object({
  name: z.string().trim().min(2, V.required).max(120),
  contactName: z.string().trim().min(2, V.required).max(80),
  email: z.string().trim().email(V.email),
  phone: z.string().trim().min(7, V.phone).max(20, V.phone),
  gstin: z.string().trim().refine((value) => value === '' || GSTIN_PATTERN.test(value.toUpperCase()), V.gstin),
  city: z.string().trim().min(2, V.required).max(60),
  state: z.string().trim().min(2, V.required).max(60),
  leadTimeDays: z.number({ error: V.leadTime }).int(V.leadTime).min(0, V.leadTime).max(180, V.leadTime),
  paymentTerms: z.string().trim().min(2, V.required).max(80),
  isActive: z.boolean(),
})

export const purchaseOrderFormSchema = z.object({
  supplierId: z.string().min(1, V.required),
  warehouseId: z.string().min(1, V.required),
  expectedDate: z.string(),
  notes: text,
  lines: z
    .array(
      z.object({
        productId: z.string().min(1, V.noLineProduct),
        quantityOrdered: quantity,
        unitCost: money,
      }),
    )
    .min(1, V.lines),
})

export const receiveFormSchema = z.object({
  lines: z.array(
    z.object({
      productId: z.string(),
      quantity: z.number({ error: V.quantityZero }).int(V.quantityZero).min(0, V.quantityZero),
    }),
  ),
})

export type AdjustFormValues = z.infer<typeof adjustFormSchema>
export type TransferFormValues = z.infer<typeof transferFormSchema>
export type DamageFormValues = z.infer<typeof damageFormSchema>
export type WriteOffFormValues = z.infer<typeof writeOffFormSchema>
export type WarehouseFormValues = z.infer<typeof warehouseFormSchema>
export type SupplierFormValues = z.infer<typeof supplierFormSchema>
export type PurchaseOrderFormValues = z.infer<typeof purchaseOrderFormSchema>
export type ReceiveFormValues = z.infer<typeof receiveFormSchema>
