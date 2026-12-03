import type { ReturnReason } from '@/features/orders/types'

export const RETURN_CASE_TYPES = ['return', 'replacement', 'damage'] as const
export type ReturnCaseType = (typeof RETURN_CASE_TYPES)[number]

export const DAMAGE_REASONS = ['transit_damage', 'manufacturing_defect', 'missing_parts', 'wrong_colour', 'other'] as const
export type DamageReason = (typeof DAMAGE_REASONS)[number]

export type CaseReason = ReturnReason | DamageReason

// Replacements use the customer-facing reasons. Damage complaints use the damage-specific list.
export const REPLACEMENT_REASONS = ['damaged', 'wrong_item', 'not_as_described'] as const satisfies readonly ReturnReason[]

export type CaseStatus = 'requested' | 'approved' | 'rejected' | 'completed'
export type RefundStatus = 'not_applicable' | 'pending' | 'processed'

export interface ReturnCase {
  id: string
  caseNumber: string
  type: ReturnCaseType
  orderId: string
  orderNumber: string
  customerName: string
  itemName: string
  itemCount: number
  reason: CaseReason
  note: string
  status: CaseStatus
  refundStatus: RefundStatus
  /** Rupees, GST-inclusive. Zero when no refund applies. */
  refundAmount: number
  requestedAt: string
  resolvedAt: string | null
}

export interface ReturnCaseQuery {
  type: ReturnCaseType | 'all'
  status: CaseStatus | 'all'
  periodDays: number | null
  search: string
  refundsOnly: boolean
}

export interface ReturnCaseCreateInput {
  type: Exclude<ReturnCaseType, 'return'>
  orderId: string
  reason: CaseReason
  note: string
}
