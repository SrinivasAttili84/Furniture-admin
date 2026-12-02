import { CANCEL_REASONS, CARRIERS, PAYMENT_METHODS, type Order, type OrderLine, type OrderStatus, type PaymentMethod, type Shipment, type ReturnRequest, type TimelineEvent } from '@/features/orders/types'
import { round2 } from '@/features/orders/utils/orderMath'
import type { Customer } from '@/features/customers/types'
import { SEED_NOW, SEED_PRODUCTS } from '@/features/customers/services/mock/mockCustomerData'
import { seededRandom } from '@/lib/seededRandom'

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS
const STAGES: OrderStatus[] = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered']
const COUPONS = [
  { code: 'WELCOME10', rate: 0.1 },
  { code: 'SAVE5', rate: 0.05 },
]

// Timestamps never run past the seed time, so the timeline never shows future events.
const clamp = (ms: number): string => new Date(Math.min(ms, SEED_NOW)).toISOString()

export function createSeedOrders(customers: Customer[]): Order[] {
  const rand = seededRandom(7741)
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(rand() * items.length)]
  const products = SEED_PRODUCTS.filter((product) => product.isActive)
  const orders: Order[] = []

  for (let index = 0; index < 42; index++) {
    const customer = pick(customers.filter((item) => item.accountStatus !== 'suspended' || index % 2 === 0))
    const maxAgeDays = Math.max(0, Math.floor((SEED_NOW - new Date(customer.createdAt).getTime()) / DAY_MS) - 1)
    const ageDays = Math.min(Math.floor(rand() * 380), maxAgeDays)
    const placedMs = SEED_NOW - ageDays * DAY_MS - rand() * DAY_MS * 0.8
    const placedAt = clamp(placedMs)

    let status: OrderStatus
    if (ageDays <= 1) status = pick<OrderStatus>(['pending', 'confirmed', 'processing'])
    else if (ageDays <= 4) status = pick<OrderStatus>(['confirmed', 'processing', 'packed', 'shipped'])
    else {
      const roll = rand()
      status = roll < 0.8 ? 'delivered' : roll < 0.88 ? 'cancelled' : roll < 0.95 && ageDays >= 8 ? 'returned' : 'delivered'
    }

    const lineCount = 1 + Math.floor(rand() * 3)
    const chosen = new Set<number>()
    while (chosen.size < lineCount) chosen.add(Math.floor(rand() * products.length))
    const lines: OrderLine[] = [...chosen].map((productIndex, lineIndex) => {
      const product = products[productIndex]
      const quantity = rand() < 0.75 ? 1 : 2
      const gross = product.sellingPrice * quantity
      const promo = rand() < 0.35 ? round2(gross * 0.08) : 0
      return {
        id: `line_${index}_${lineIndex}`,
        productId: product.id,
        name: product.name,
        sku: product.sku,
        imageUrl: product.images[0]?.url ?? null,
        hsn: '940360',
        quantity,
        unitPrice: product.sellingPrice,
        discount: promo,
        gstRate: product.gstRate,
      }
    })

    const couponCode = rand() < 0.25 ? pick(COUPONS) : null
    const grossTotal = lines.reduce((total, line) => total + line.unitPrice * line.quantity, 0)
    const couponAmount = couponCode ? round2(grossTotal * couponCode.rate) : 0
    if (couponAmount > 0) lines[0].discount = round2(lines[0].discount + couponAmount)

    const itemsNet = lines.reduce((total, line) => total + Math.max(0, line.unitPrice * line.quantity - line.discount), 0)
    const shippingFee = itemsNet >= 25000 ? 0 : 499
    const grandTotal = round2(itemsNet + shippingFee)

    const method: PaymentMethod = rand() < 0.2 ? 'cod' : pick(PAYMENT_METHODS.filter((item) => item !== 'cod'))
    const isCod = method === 'cod'
    const shipping = customer.addresses.find((address) => address.isDefault) ?? customer.addresses[0]

    const stageIndex = STAGES.indexOf(status === 'cancelled' || status === 'returned' ? 'delivered' : status)
    const hasShipment = status === 'shipped' || status === 'delivered' || status === 'returned'
    const shippedMs = placedMs + DAY_MS
    const deliveredMs = shippedMs + 3 * DAY_MS
    const carrier = pick(CARRIERS)
    const awb = `${carrier.replace(/\s+/g, '').slice(0, 2).toUpperCase()}${Math.floor(10000000 + rand() * 89999999)}`

    const shipments: Shipment[] = []
    if (hasShipment) {
      const delivered = status !== 'shipped'
      shipments.push({
        id: `shp_${index}`,
        carrier,
        awb,
        status: delivered ? 'delivered' : rand() < 0.5 ? 'in_transit' : 'out_for_delivery',
        shippedAt: clamp(shippedMs),
        estimatedDelivery: clamp(shippedMs + 4 * DAY_MS),
        events: [
          { at: clamp(shippedMs), location: 'Hyderabad hub', description: 'Label created and parcel handed over' },
          { at: clamp(shippedMs + 3 * HOUR_MS), location: 'Hyderabad hub', description: 'Picked up by carrier' },
          { at: clamp(shippedMs + DAY_MS), location: 'Transit hub', description: 'In transit to destination city' },
          ...(delivered ? [{ at: clamp(deliveredMs), location: shipping.city, description: 'Delivered' }] : []),
        ],
      })
    }

    const timeline: TimelineEvent[] = [
      { id: `tl_${index}_0`, at: placedAt, title: 'Order placed', detail: `Placed by ${customer.name} on the website.` },
    ]
    const paidOnline = !isCod
    if (paidOnline) timeline.push({ id: `tl_${index}_p`, at: placedAt, title: 'Payment received', detail: 'Payment captured at checkout.' })

    const stageEvents: Record<string, { title: string; detail: string }> = {
      confirmed: { title: 'Order confirmed', detail: 'Stock reserved for this order.' },
      processing: { title: 'Processing started', detail: 'Items picked from the warehouse.' },
      packed: { title: 'Packed', detail: 'Packed and ready for dispatch.' },
      shipped: { title: 'Shipped', detail: `Handed to ${carrier}. Tracking ${awb}.` },
      delivered: { title: 'Delivered', detail: 'Delivered to the shipping address.' },
    }

    if (status === 'cancelled') {
      const reachedStage = Math.min(2, Math.floor(rand() * 3))
      for (let s = 1; s <= reachedStage + 1; s++) {
        const stage = STAGES[s]
        if (stage === 'shipped' || stage === 'delivered') break
        timeline.push({ id: `tl_${index}_${s}`, at: clamp(placedMs + s * 2 * HOUR_MS), ...stageEvents[stage] })
      }
      timeline.push({ id: `tl_${index}_c`, at: clamp(placedMs + 4 * HOUR_MS), title: 'Cancelled', detail: 'Cancelled before dispatch. Stock released.' })
    } else {
      for (let s = 1; s <= stageIndex; s++) {
        const stage = STAGES[s]
        const at = stage === 'shipped' ? shippedMs : stage === 'delivered' ? deliveredMs : placedMs + s * 2 * HOUR_MS
        timeline.push({ id: `tl_${index}_${s}`, at: clamp(at), ...stageEvents[stage] })
      }
    }

    const returns: ReturnRequest[] = []
    if (status === 'returned') {
      const requestedMs = deliveredMs + 2 * DAY_MS
      timeline.push({ id: `tl_${index}_r`, at: clamp(requestedMs), title: 'Return requested', detail: 'Customer requested a return.' })
      timeline.push({ id: `tl_${index}_ra`, at: clamp(requestedMs + DAY_MS), title: 'Return approved', detail: 'Refund issued to the original payment method.' })
      timeline.push({ id: `tl_${index}_rt`, at: clamp(requestedMs + DAY_MS), title: 'Returned', detail: 'Return received and order closed.' })
      returns.push({
        id: `ret_${index}`,
        reason: pick(['damaged', 'wrong_item', 'not_as_described', 'changed_mind'] as const),
        note: 'Requested after delivery. Items were unpacked and checked.',
        status: 'approved',
        requestedAt: clamp(requestedMs),
        resolvedAt: clamp(requestedMs + DAY_MS),
      })
    }
    if (status === 'delivered' && rand() < 0.15) {
      returns.push({
        id: `ret_${index}`,
        reason: 'damaged',
        note: 'Customer reports a scratch on the leg.',
        status: 'requested',
        requestedAt: clamp(SEED_NOW - DAY_MS),
        resolvedAt: null,
      })
    }

    // Online payments are captured at checkout. COD is captured only once the parcel is delivered.
    const captured = status === 'cancelled' ? !isCod : !isCod || status === 'delivered' || status === 'returned'
    const closed = status === 'cancelled' || status === 'returned'
    const paymentStatus = closed ? (captured ? 'refunded' : 'pending') : captured ? 'paid' : 'pending'
    const orderNumber = `FL-26${String(index + 1).padStart(4, '0')}`

    if (status === 'cancelled' && captured) {
      timeline.push({ id: `tl_${index}_f`, at: clamp(placedMs + 5 * HOUR_MS), title: 'Refund issued', detail: 'Full refund sent to the original payment method.' })
    }

    orders.push({
      id: `ord_${index + 1}`,
      orderNumber,
      placedAt,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      status,
      lines,
      shippingAddress: { ...shipping },
      shippingFee,
      couponCode: couponCode?.code ?? null,
      couponAmount,
      payment: {
        method,
        status: paymentStatus,
        reference: isCod ? `COD-${orderNumber}` : `TXN${Math.floor(1e9 + rand() * 9e9)}`,
        amountPaid: captured ? grandTotal : 0,
        refundedAmount: closed && captured ? grandTotal : 0,
        paidAt: captured ? placedAt : null,
      },
      timeline,
      shipments,
      returns,
      cancelReason: status === 'cancelled' ? pick(CANCEL_REASONS) : null,
      invoiceNumber: status === 'pending' ? null : `INV-2026-${String(index + 1).padStart(4, '0')}`,
      notes: '',
    })
  }

  return orders.sort((a, b) => b.placedAt.localeCompare(a.placedAt))
}
