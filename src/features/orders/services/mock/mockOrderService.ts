import { STRINGS } from '@/constants/strings'
import { SEED_CUSTOMERS } from '@/features/customers/services/mock/mockCustomerData'
import type { OrderService } from '@/features/orders/services/orderService'
import { createSeedOrders } from '@/features/orders/services/mock/mockOrderData'
import {
  CARRIERS,
  type Order,
  type OrderQuery,
  type OrderSummary,
  type Paged,
  type Shipment,
} from '@/features/orders/types'
import { canCancel, orderItemCount, orderTotals, TRANSITIONS, toOrderSummary } from '@/features/orders/utils/orderMath'
import { mockApiError } from '@/services/mock/mockApiError'
import { simulateLatency } from '@/services/mock/simulateLatency'

const E = STRINGS.orders.errors
const DAY_MS = 24 * 60 * 60 * 1000
let counter = 0
const nextId = (prefix: string): string => {
  counter += 1
  return `${prefix}_${Date.now().toString(36)}${counter}`
}

// In-memory store. Changes last for the browser session, like the other mock services.
let state: Order[] | null = null
const db = (): Order[] => {
  state ??= createSeedOrders(structuredClone(SEED_CUSTOMERS))
  return state
}

/** Read-only view of every order. The customer service uses it to compute purchase history and lifetime value. */
export const ordersSnapshot = (): Order[] => db()

const findOrder = (id: string): Order => {
  const order = db().find((item) => item.id === id)
  if (!order) throw mockApiError(404, E.notFound)
  return order
}

const save = (next: Order): Order => {
  state = db().map((item) => (item.id === next.id ? next : item))
  return structuredClone(next)
}

const now = (): string => new Date().toISOString()

const withEvent = (order: Order, title: string, detail: string): Order => ({
  ...order,
  timeline: [...order.timeline, { id: nextId('tl'), at: now(), title, detail }],
})

const assignInvoice = (order: Order): Order =>
  order.invoiceNumber ? order : { ...order, invoiceNumber: `INV-2026-${order.orderNumber.slice(-4)}` }

const awbFor = (carrier: Shipment['carrier']): string =>
  `${carrier.replace(/\s+/g, '').slice(0, 2).toUpperCase()}${Math.floor(10000000 + Math.random() * 89999999)}`

export const mockOrderService: OrderService = {
  async list(query: OrderQuery): Promise<Paged<OrderSummary>> {
    await simulateLatency(350)
    const term = query.search.trim().toLowerCase()
    const cutoff = query.periodDays ? Date.now() - query.periodDays * DAY_MS : null
    const matches = db()
      .map(toOrderSummary)
      .filter((row) => query.status === 'all' || row.status === query.status)
      .filter((row) => query.paymentStatus === 'all' || row.paymentStatus === query.paymentStatus)
      .filter((row) => cutoff === null || new Date(row.placedAt).getTime() >= cutoff)
      .filter((row) => !term || `${row.orderNumber} ${row.customerName} ${row.customerEmail}`.toLowerCase().includes(term))
    const start = (query.page - 1) * query.pageSize
    return structuredClone({ items: matches.slice(start, start + query.pageSize), total: matches.length })
  },

  async get(id: string): Promise<Order> {
    await simulateLatency(300)
    return structuredClone(findOrder(id))
  },

  async updateStatus(id, input) {
    await simulateLatency(400)
    const order = findOrder(id)
    if (!TRANSITIONS[order.status].includes(input.status)) throw mockApiError(422, E.invalidTransition)
    let next: Order = { ...order, status: input.status }
    if (input.status === 'confirmed') next = assignInvoice(next)
    if (input.status === 'delivered') {
      const shipments = order.shipments.map((shipment, index) =>
        index === order.shipments.length - 1
          ? { ...shipment, status: 'delivered' as const, events: [...shipment.events, { at: now(), location: order.shippingAddress.city, description: 'Delivered' }] }
          : shipment,
      )
      const cod = order.payment.method === 'cod'
      next = {
        ...next,
        shipments,
        payment: cod ? { ...order.payment, status: 'paid', amountPaid: orderTotals(order).grandTotal, paidAt: now() } : order.payment,
      }
    }
    next = withEvent(next, `Moved to ${input.status}`, input.note || `Status changed from ${order.status} to ${input.status}.`)
    return save(next)
  },

  async ship(id, input) {
    await simulateLatency(450)
    const order = findOrder(id)
    if (order.status !== 'packed') throw mockApiError(422, E.shipNotAllowed)
    if (!CARRIERS.includes(input.carrier)) throw mockApiError(422, E.shipNotAllowed)
    const shippedAt = now()
    const shipment: Shipment = {
      id: nextId('shp'),
      carrier: input.carrier,
      awb: awbFor(input.carrier),
      status: 'picked_up',
      shippedAt,
      estimatedDelivery: new Date(Date.now() + 4 * DAY_MS).toISOString(),
      events: [
        { at: shippedAt, location: 'Hyderabad hub', description: 'Label created and parcel handed over' },
        { at: shippedAt, location: 'Hyderabad hub', description: 'Picked up by carrier' },
      ],
    }
    const next: Order = assignInvoice({ ...order, status: 'shipped', shipments: [...order.shipments, shipment] })
    return save(withEvent(next, 'Shipped', `Handed to ${input.carrier}. Tracking ${shipment.awb}.`))
  },

  async cancel(id, input) {
    await simulateLatency(400)
    const order = findOrder(id)
    if (!canCancel(order.status)) throw mockApiError(422, E.cancelNotAllowed)
    const captured = order.payment.amountPaid > 0
    let next: Order = {
      ...order,
      status: 'cancelled',
      cancelReason: input.reason,
      payment: captured
        ? { ...order.payment, status: 'refunded', refundedAmount: order.payment.amountPaid }
        : order.payment,
    }
    next = withEvent(next, 'Cancelled', `Reason: ${input.reason.replace(/_/g, ' ')}. ${input.note}`.trim())
    if (captured) next = withEvent(next, 'Refund issued', 'Full refund sent to the original payment method.')
    return save(next)
  },

  async requestReturn(id, input) {
    await simulateLatency(400)
    const order = findOrder(id)
    if (order.status !== 'delivered') throw mockApiError(422, E.returnNotAllowed)
    if (order.returns.some((item) => item.status === 'requested')) throw mockApiError(422, E.returnOpen)
    const request = { id: nextId('ret'), reason: input.reason, note: input.note, status: 'requested' as const, requestedAt: now(), resolvedAt: null }
    return save(withEvent({ ...order, returns: [request, ...order.returns] }, 'Return requested', input.note || 'Customer asked for a return.'))
  },

  async resolveReturn(id, input) {
    await simulateLatency(400)
    const order = findOrder(id)
    const request = order.returns.find((item) => item.id === input.returnId)
    if (!request || request.status !== 'requested') throw mockApiError(422, E.returnNotPending)
    const returns = order.returns.map((item) =>
      item.id === request.id ? { ...item, status: input.decision === 'approve' ? ('approved' as const) : ('rejected' as const), resolvedAt: now() } : item,
    )
    if (input.decision === 'reject') {
      return save(withEvent({ ...order, returns }, 'Return rejected', 'The return request was declined.'))
    }
    const refunded = order.payment.amountPaid
    let next: Order = {
      ...order,
      status: 'returned',
      returns,
      payment: { ...order.payment, status: 'refunded', refundedAmount: refunded },
    }
    next = withEvent(next, 'Return approved', 'Refund issued to the original payment method.')
    next = withEvent(next, 'Returned', `${orderItemCount(order)} items received back and the order is closed.`)
    return save(next)
  },
}
