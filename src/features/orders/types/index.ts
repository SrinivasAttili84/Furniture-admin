export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
  'returned',
] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const PAYMENT_METHODS = ['upi', 'card', 'netbanking', 'cod', 'wallet'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const PAYMENT_STATUSES = ['paid', 'pending', 'refunded'] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

export const RETURN_REASONS = ['damaged', 'wrong_item', 'not_as_described', 'changed_mind'] as const
export type ReturnReason = (typeof RETURN_REASONS)[number]

export const CANCEL_REASONS = ['customer_request', 'payment_failed', 'out_of_stock', 'address_issue', 'other'] as const
export type CancelReason = (typeof CANCEL_REASONS)[number]

// Sample carrier names. Real carrier integrations come with the backend.
export const CARRIERS = ['Swift Freight', 'BlueLine Express', 'Metro Parcel'] as const
export type Carrier = (typeof CARRIERS)[number]

export const SHIPMENT_STATUSES = ['label_created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'] as const
export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number]

export type ReturnStatus = 'requested' | 'approved' | 'rejected'

export interface Address {
  id: string
  label: string
  name: string
  phone: string
  line1: string
  line2: string
  city: string
  state: string
  postcode: string
  isDefault: boolean
}

export interface OrderLine {
  id: string
  productId: string
  name: string
  sku: string
  imageUrl: string | null
  hsn: string
  quantity: number
  /** GST-inclusive unit price, as shown to the customer. */
  unitPrice: number
  /** Discount in rupees for the whole line, GST-inclusive. Coupon share is included. */
  discount: number
  gstRate: number
}

export interface OrderPayment {
  method: PaymentMethod
  status: PaymentStatus
  reference: string
  amountPaid: number
  refundedAmount: number
  paidAt: string | null
}

export interface TimelineEvent {
  id: string
  at: string
  title: string
  detail: string
}

export interface ShipmentEvent {
  at: string
  location: string
  description: string
}

export interface Shipment {
  id: string
  carrier: Carrier
  awb: string
  status: ShipmentStatus
  shippedAt: string
  estimatedDelivery: string
  events: ShipmentEvent[]
}

export interface ReturnRequest {
  id: string
  reason: ReturnReason
  note: string
  status: ReturnStatus
  requestedAt: string
  resolvedAt: string | null
}

export interface Order {
  id: string
  orderNumber: string
  placedAt: string
  customerId: string
  customerName: string
  customerEmail: string
  customerPhone: string
  status: OrderStatus
  lines: OrderLine[]
  shippingAddress: Address
  shippingFee: number
  couponCode: string | null
  couponAmount: number
  payment: OrderPayment
  timeline: TimelineEvent[]
  shipments: Shipment[]
  returns: ReturnRequest[]
  cancelReason: CancelReason | null
  invoiceNumber: string | null
  notes: string
}

export interface OrderSummary {
  id: string
  orderNumber: string
  placedAt: string
  customerId: string
  customerName: string
  customerEmail: string
  itemCount: number
  grandTotal: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  paymentMethod: PaymentMethod
}

export interface OrderQuery {
  search: string
  status: OrderStatus | 'all'
  paymentStatus: PaymentStatus | 'all'
  periodDays: number | null
  page: number
  pageSize: number
}

export interface Paged<T> {
  items: T[]
  total: number
}

export interface StatusUpdateInput {
  status: Exclude<OrderStatus, 'shipped' | 'cancelled' | 'returned'>
  note: string
}

export interface CancelInput {
  reason: CancelReason
  note: string
}

export interface ShipInput {
  carrier: Carrier
}

export interface ReturnInput {
  reason: ReturnReason
  note: string
}

export interface ResolveReturnInput {
  returnId: string
  decision: 'approve' | 'reject'
}
