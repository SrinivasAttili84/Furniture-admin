import type { Order, OrderLine, OrderStatus, OrderSummary } from '@/features/orders/types'

// Prices are GST-inclusive. Intra-state supply splits GST into CGST and SGST, inter-state uses IGST.
export const SELLER_STATE = 'Telangana'
export const SHIPPING_GST_RATE = 18

export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['packed', 'cancelled'],
  packed: ['shipped'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
  returned: [],
}

const CANCELLABLE: OrderStatus[] = ['pending', 'confirmed', 'processing']
export const canCancel = (status: OrderStatus): boolean => CANCELLABLE.includes(status)

export const round2 = (value: number): number => Math.round(value * 100) / 100

export function lineBreakdown(line: OrderLine) {
  const gross = line.unitPrice * line.quantity
  const net = Math.max(0, gross - line.discount)
  const gst = (net * line.gstRate) / (100 + line.gstRate)
  return { gross, net, gst, taxable: net - gst }
}

export function orderTotals(order: Order) {
  const lines = order.lines.map(lineBreakdown)
  const sum = (pick: (line: (typeof lines)[number]) => number) => lines.reduce((total, line) => total + pick(line), 0)

  const itemsGross = sum((line) => line.gross)
  const itemsNet = sum((line) => line.net)
  const itemsGst = sum((line) => line.gst)
  const discount = order.lines.reduce((total, line) => total + line.discount, 0)

  const shippingGst = (order.shippingFee * SHIPPING_GST_RATE) / (100 + SHIPPING_GST_RATE)
  const gstTotal = itemsGst + shippingGst
  const taxable = sum((line) => line.taxable) + (order.shippingFee - shippingGst)
  const intraState = order.shippingAddress.state === SELLER_STATE

  return {
    itemsGross: round2(itemsGross),
    discount: round2(discount),
    shipping: round2(order.shippingFee),
    taxable: round2(taxable),
    gstTotal: round2(gstTotal),
    cgst: intraState ? round2(gstTotal / 2) : 0,
    sgst: intraState ? round2(gstTotal / 2) : 0,
    igst: intraState ? 0 : round2(gstTotal),
    intraState,
    grandTotal: round2(itemsNet + order.shippingFee),
    couponAmount: round2(order.couponAmount),
  }
}

export const orderItemCount = (order: Pick<Order, 'lines'>): number =>
  order.lines.reduce((total, line) => total + line.quantity, 0)

export function toOrderSummary(order: Order): OrderSummary {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    placedAt: order.placedAt,
    customerId: order.customerId,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    itemCount: orderItemCount(order),
    grandTotal: orderTotals(order).grandTotal,
    status: order.status,
    paymentStatus: order.payment.status,
    paymentMethod: order.payment.method,
  }
}
