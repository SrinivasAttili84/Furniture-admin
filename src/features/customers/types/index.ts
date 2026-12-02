import type { Address, CancelReason, OrderSummary } from '@/features/orders/types'

export const ACCOUNT_STATUSES = ['active', 'suspended', 'closed'] as const
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number]

export const SEGMENTS = ['vip', 'loyal', 'new', 'at_risk', 'dormant'] as const
export type Segment = (typeof SEGMENTS)[number]

export const TICKET_STATUSES = ['open', 'pending', 'resolved'] as const
export type TicketStatus = (typeof TICKET_STATUSES)[number]

export const TICKET_CHANNELS = ['email', 'chat', 'phone'] as const
export type TicketChannel = (typeof TICKET_CHANNELS)[number]

export interface SupportTicket {
  id: string
  subject: string
  summary: string
  channel: TicketChannel
  status: TicketStatus
  openedAt: string
  updatedAt: string
  relatedOrderNumber: string | null
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  accountStatus: AccountStatus
  createdAt: string
  marketingOptIn: boolean
  addresses: Address[]
  /** Product ids saved to the wishlist. */
  wishlist: string[]
  tickets: SupportTicket[]
}

export interface CustomerSummary {
  id: string
  name: string
  email: string
  phone: string
  accountStatus: AccountStatus
  segment: Segment
  totalOrders: number
  lifetimeValue: number
  lastOrderAt: string | null
  createdAt: string
}

export interface CustomerStats {
  totalOrders: number
  lifetimeValue: number
  averageOrder: number
  lastOrderAt: string | null
  segment: Segment
  wishlistItems: number
  openTickets: number
}

export interface WishlistItem {
  productId: string
  name: string
  sku: string
  category: string
  imageUrl: string | null
  sellingPrice: number
  inStock: boolean
  stockQuantity: number
  /** Number of customers who saved this product, including this one. */
  wishlistedBy: number
}

export interface CustomerDetail extends Omit<CustomerSummary, 'totalOrders' | 'lifetimeValue' | 'lastOrderAt' | 'segment'> {
  marketingOptIn: boolean
  addresses: Address[]
  stats: CustomerStats
  purchases: OrderSummary[]
  wishlist: WishlistItem[]
  tickets: SupportTicket[]
}

export interface CustomerQuery {
  search: string
  accountStatus: AccountStatus | 'all'
  segment: Segment | 'all'
  page: number
  pageSize: number
}

export interface Paged<T> {
  items: T[]
  total: number
}

export interface AddressInput {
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

export interface TicketInput {
  subject: string
  summary: string
  channel: TicketChannel
  status: TicketStatus
  relatedOrderNumber: string | null
}

export type CancelOrderReason = CancelReason
