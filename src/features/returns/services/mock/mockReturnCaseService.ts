import { STRINGS } from '@/constants/strings'
import { mockOrderService, ordersSnapshot } from '@/features/orders/services/mock/mockOrderService'
import type { Order } from '@/features/orders/types'
import { orderItemCount } from '@/features/orders/utils/orderMath'
import type { ReturnCaseService } from '@/features/returns/services/returnCaseService'
import type { CaseReason, ReturnCase, ReturnCaseCreateInput, ReturnCaseQuery } from '@/features/returns/types'
import { mockApiError } from '@/services/mock/mockApiError'
import { simulateLatency } from '@/services/mock/simulateLatency'

const E = STRINGS.returns.errors
const DAY_MS = 86_400_000

// Return requests live in the orders store, so approvals stay in step with order status and payments.
// Replacements and damage complaints have no order-side record, so they are kept here.
let extraCases: ReturnCase[] | null = null
const extras = (): ReturnCase[] => {
  extraCases ??= seedExtraCases()
  return extraCases
}

const daysAgo = (days: number): string => new Date(Date.now() - days * DAY_MS).toISOString()
const firstItemName = (order: Order): string => order.lines[0]?.name ?? '—'
const firstLineRefund = (order: Order): number => {
  const line = order.lines[0]
  return line ? Math.max(0, line.unitPrice * line.quantity - line.discount) : 0
}

function caseFromOrder(order: Order, fields: Pick<ReturnCase, 'id' | 'caseNumber' | 'type' | 'reason' | 'note' | 'status' | 'refundStatus' | 'refundAmount' | 'requestedAt' | 'resolvedAt'>): ReturnCase {
  return {
    ...fields,
    orderId: order.id,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    itemName: firstItemName(order),
    itemCount: orderItemCount(order),
  }
}

function seedExtraCases(): ReturnCase[] {
  const delivered = ordersSnapshot().filter((order) => order.status === 'delivered')
  const [a, b, c, d] = delivered
  if (!a || !b || !c || !d) return []
  return [
    caseFromOrder(a, { id: 'rc-rep-1', caseNumber: `${a.orderNumber}-C1`, type: 'replacement', reason: 'wrong_item', note: 'Received a sofa in the wrong fabric.', status: 'requested', refundStatus: 'not_applicable', refundAmount: 0, requestedAt: daysAgo(1), resolvedAt: null }),
    caseFromOrder(b, { id: 'rc-rep-2', caseNumber: `${b.orderNumber}-C1`, type: 'replacement', reason: 'damaged', note: 'Table top arrived chipped.', status: 'completed', refundStatus: 'not_applicable', refundAmount: 0, requestedAt: daysAgo(12), resolvedAt: daysAgo(8) }),
    caseFromOrder(c, { id: 'rc-dmg-1', caseNumber: `${c.orderNumber}-C1`, type: 'damage', reason: 'transit_damage', note: 'Box crushed on arrival; leg snapped.', status: 'approved', refundStatus: 'pending', refundAmount: firstLineRefund(c), requestedAt: daysAgo(3), resolvedAt: daysAgo(2) }),
    caseFromOrder(d, { id: 'rc-dmg-2', caseNumber: `${d.orderNumber}-C1`, type: 'damage', reason: 'missing_parts', note: 'Screws and fitting kit missing.', status: 'requested', refundStatus: 'not_applicable', refundAmount: 0, requestedAt: daysAgo(0), resolvedAt: null }),
  ]
}

// Each order return request becomes a case. Refund follows the order: approved returns are refunded in full.
function orderReturnCases(): ReturnCase[] {
  return ordersSnapshot().flatMap((order) =>
    order.returns.map((request, index) => {
      const approved = request.status === 'approved'
      return caseFromOrder(order, {
        id: request.id,
        caseNumber: `${order.orderNumber}-R${order.returns.length - index}`,
        type: 'return',
        reason: request.reason,
        note: request.note,
        status: request.status,
        refundStatus: approved ? 'processed' : 'not_applicable',
        refundAmount: approved ? order.payment.amountPaid : 0,
        requestedAt: request.requestedAt,
        resolvedAt: request.resolvedAt,
      })
    }),
  )
}

const allCases = (): ReturnCase[] => [...orderReturnCases(), ...extras()]

const findOrderForReturn = (returnId: string): Order | undefined =>
  ordersSnapshot().find((order) => order.returns.some((item) => item.id === returnId))

function findExtra(id: string): ReturnCase {
  const found = extras().find((item) => item.id === id)
  if (!found) throw mockApiError(404, E.notFound)
  return found
}

function matchesQuery(item: ReturnCase, query: ReturnCaseQuery): boolean {
  if (query.type !== 'all' && item.type !== query.type) return false
  if (query.status !== 'all' && item.status !== query.status) return false
  if (query.refundsOnly && item.refundStatus === 'not_applicable') return false
  if (query.periodDays !== null && item.requestedAt < daysAgo(query.periodDays)) return false
  const term = query.search.trim().toLowerCase()
  if (!term) return true
  return [item.caseNumber, item.orderNumber, item.customerName, item.itemName].some((value) => value.toLowerCase().includes(term))
}

export const mockReturnCaseService: ReturnCaseService = {
  async list(query) {
    await simulateLatency(300)
    return structuredClone(allCases().filter((item) => matchesQuery(item, query)).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)))
  },

  async approve(id) {
    await simulateLatency(400)
    const order = findOrderForReturn(id)
    if (order) {
      await mockOrderService.resolveReturn(order.id, { returnId: id, decision: 'approve' })
      const refreshed = allCases().find((item) => item.id === id)
      if (!refreshed) throw mockApiError(404, E.notFound)
      return structuredClone(refreshed)
    }
    const item = findExtra(id)
    if (item.status !== 'requested') throw mockApiError(422, E.notRequested)
    item.status = 'approved'
    item.resolvedAt = new Date().toISOString()
    if (item.type === 'damage') item.refundStatus = 'pending'
    return structuredClone(item)
  },

  async reject(id) {
    await simulateLatency(400)
    const order = findOrderForReturn(id)
    if (order) {
      await mockOrderService.resolveReturn(order.id, { returnId: id, decision: 'reject' })
      const refreshed = allCases().find((item) => item.id === id)
      if (!refreshed) throw mockApiError(404, E.notFound)
      return structuredClone(refreshed)
    }
    const item = findExtra(id)
    if (item.status !== 'requested') throw mockApiError(422, E.notRequested)
    item.status = 'rejected'
    item.resolvedAt = new Date().toISOString()
    return structuredClone(item)
  },

  async complete(id) {
    await simulateLatency(350)
    const item = findExtra(id)
    if (item.status !== 'approved') throw mockApiError(422, E.notApproved)
    item.status = 'completed'
    item.resolvedAt = new Date().toISOString()
    return structuredClone(item)
  },

  async markRefundProcessed(id) {
    await simulateLatency(350)
    const item = findExtra(id)
    if (item.refundStatus !== 'pending') throw mockApiError(422, E.notPendingRefund)
    item.refundStatus = 'processed'
    return structuredClone(item)
  },

  async create(input: ReturnCaseCreateInput) {
    await simulateLatency(450)
    const order = ordersSnapshot().find((item) => item.id === input.orderId)
    if (!order) throw mockApiError(404, E.notFound)
    if (order.status !== 'delivered') throw mockApiError(422, E.notDelivered)
    const sequence = extras().filter((item) => item.orderId === order.id).length + 1
    const record = caseFromOrder(order, {
      id: crypto.randomUUID(),
      caseNumber: `${order.orderNumber}-C${sequence}`,
      type: input.type,
      reason: input.reason as CaseReason,
      note: input.note.trim(),
      status: 'requested',
      refundStatus: 'not_applicable',
      refundAmount: input.type === 'damage' ? firstLineRefund(order) : 0,
      requestedAt: new Date().toISOString(),
      resolvedAt: null,
    })
    extras().unshift(record)
    return structuredClone(record)
  },
}
