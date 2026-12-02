import { STRINGS } from '@/constants/strings'
import type { CustomerService } from '@/features/customers/services/customerService'
import { SEED_CUSTOMERS, SEED_PRODUCTS } from '@/features/customers/services/mock/mockCustomerData'
import type {
  Customer,
  CustomerDetail,
  CustomerQuery,
  CustomerSummary,
  Segment,
  SupportTicket,
  WishlistItem,
} from '@/features/customers/types'
import { segmentFor } from '@/features/customers/utils/segmentation'
import { ordersSnapshot } from '@/features/orders/services/mock/mockOrderService'
import type { Address, Order, OrderSummary, Paged } from '@/features/orders/types'
import { orderTotals, toOrderSummary } from '@/features/orders/utils/orderMath'
import { mockApiError } from '@/services/mock/mockApiError'
import { simulateLatency } from '@/services/mock/simulateLatency'

const E = STRINGS.customers.errors
let counter = 0
const nextId = (prefix: string): string => {
  counter += 1
  return `${prefix}_${Date.now().toString(36)}${counter}`
}

let state: Customer[] | null = null
const db = (): Customer[] => {
  state ??= structuredClone(SEED_CUSTOMERS)
  return state
}

const findCustomer = (id: string): Customer => {
  const customer = db().find((item) => item.id === id)
  if (!customer) throw mockApiError(404, E.notFound)
  return customer
}

const saveCustomer = (next: Customer): void => {
  state = db().map((item) => (item.id === next.id ? next : item))
}

// Purchases that count toward lifetime value: cancelled and returned orders are excluded.
const COUNTED = (order: Order): boolean => order.status !== 'cancelled' && order.status !== 'returned'

const ordersFor = (customerId: string): Order[] =>
  ordersSnapshot().filter((order) => order.customerId === customerId).sort((a, b) => b.placedAt.localeCompare(a.placedAt))

function statsFor(customer: Customer, orders: Order[]) {
  const counted = orders.filter(COUNTED)
  const lifetimeValue = counted.reduce((total, order) => total + orderTotals(order).grandTotal, 0)
  const lastOrderAt = orders[0]?.placedAt ?? null
  const totalOrders = counted.length
  return {
    totalOrders,
    lifetimeValue: Math.round(lifetimeValue * 100) / 100,
    averageOrder: totalOrders ? Math.round((lifetimeValue / totalOrders) * 100) / 100 : 0,
    lastOrderAt,
    segment: segmentFor({ orders: totalOrders, lifetimeValue, lastOrderAt, createdAt: customer.createdAt }) as Segment,
  }
}

// How many customers have each product on their wishlist. Built once per call from the live customer list.
function wishlistCounts(): Map<string, number> {
  const counts = new Map<string, number>()
  for (const customer of db()) {
    for (const productId of customer.wishlist) counts.set(productId, (counts.get(productId) ?? 0) + 1)
  }
  return counts
}

function summaryOf(customer: Customer): CustomerSummary {
  const stats = statsFor(customer, ordersFor(customer.id))
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    accountStatus: customer.accountStatus,
    segment: stats.segment,
    totalOrders: stats.totalOrders,
    lifetimeValue: stats.lifetimeValue,
    lastOrderAt: stats.lastOrderAt,
    createdAt: customer.createdAt,
  }
}

function detailOf(customer: Customer): CustomerDetail {
  const orders = ordersFor(customer.id)
  const stats = statsFor(customer, orders)
  const counts = wishlistCounts()
  const wishlist: WishlistItem[] = customer.wishlist
    .map((productId) => SEED_PRODUCTS.find((product) => product.id === productId))
    .filter((product): product is (typeof SEED_PRODUCTS)[number] => product !== undefined)
    .map((product) => ({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      category: product.category,
      imageUrl: product.images[0]?.url ?? null,
      sellingPrice: product.sellingPrice,
      inStock: product.stockQuantity > 0,
      stockQuantity: product.stockQuantity,
      wishlistedBy: counts.get(product.id) ?? 1,
    }))
  const purchases: OrderSummary[] = orders.map(toOrderSummary)
  return {
    id: customer.id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    accountStatus: customer.accountStatus,
    createdAt: customer.createdAt,
    marketingOptIn: customer.marketingOptIn,
    addresses: customer.addresses,
    stats: { ...stats, wishlistItems: wishlist.length, openTickets: customer.tickets.filter((item) => item.status !== 'resolved').length },
    purchases,
    wishlist,
    tickets: [...customer.tickets].sort((a, b) => b.openedAt.localeCompare(a.openedAt)),
  }
}

const withAddressDefault = (addresses: Address[], defaultId: string): Address[] =>
  addresses.map((address) => ({ ...address, isDefault: address.id === defaultId }))

export const mockCustomerService: CustomerService = {
  async list(query: CustomerQuery): Promise<Paged<CustomerSummary>> {
    await simulateLatency(350)
    const term = query.search.trim().toLowerCase()
    const matches = db()
      .map(summaryOf)
      .filter((row) => query.accountStatus === 'all' || row.accountStatus === query.accountStatus)
      .filter((row) => query.segment === 'all' || row.segment === query.segment)
      .filter((row) => !term || `${row.name} ${row.email} ${row.phone}`.toLowerCase().includes(term))
      .sort((a, b) => b.lifetimeValue - a.lifetimeValue || a.name.localeCompare(b.name))
    const start = (query.page - 1) * query.pageSize
    return structuredClone({ items: matches.slice(start, start + query.pageSize), total: matches.length })
  },

  async get(id: string): Promise<CustomerDetail> {
    await simulateLatency(300)
    return structuredClone(detailOf(findCustomer(id)))
  },

  async setAccountStatus(id, status) {
    await simulateLatency(400)
    const customer = findCustomer(id)
    if (customer.accountStatus === 'closed') throw mockApiError(422, E.closedAccount)
    saveCustomer({ ...customer, accountStatus: status })
    return structuredClone(detailOf(findCustomer(id)))
  },

  async saveAddress(customerId, addressId, input) {
    await simulateLatency(350)
    const customer = findCustomer(customerId)
    let addresses: Address[]
    if (addressId) {
      if (!customer.addresses.some((item) => item.id === addressId)) throw mockApiError(404, E.notFound)
      addresses = customer.addresses.map((item) => (item.id === addressId ? { ...item, ...input, id: addressId } : item))
    } else {
      addresses = [...customer.addresses, { ...input, id: nextId('addr') }]
    }
    const defaultId = input.isDefault ? (addressId ?? addresses[addresses.length - 1].id) : addresses.find((item) => item.isDefault)?.id ?? addresses[0].id
    saveCustomer({ ...customer, addresses: withAddressDefault(addresses, defaultId) })
    return structuredClone(findCustomer(customerId).addresses)
  },

  async removeAddress(customerId, addressId) {
    await simulateLatency(300)
    const customer = findCustomer(customerId)
    if (customer.addresses.length <= 1) throw mockApiError(422, E.lastAddress)
    const remaining = customer.addresses.filter((item) => item.id !== addressId)
    const wasDefault = customer.addresses.find((item) => item.id === addressId)?.isDefault
    const addresses = wasDefault ? withAddressDefault(remaining, remaining[0].id) : remaining
    saveCustomer({ ...customer, addresses })
    return structuredClone(addresses)
  },

  async setDefaultAddress(customerId, addressId) {
    await simulateLatency(250)
    const customer = findCustomer(customerId)
    const addresses = withAddressDefault(customer.addresses, addressId)
    saveCustomer({ ...customer, addresses })
    return structuredClone(addresses)
  },

  async addTicket(customerId, input) {
    await simulateLatency(400)
    const customer = findCustomer(customerId)
    const now = new Date().toISOString()
    const ticket: SupportTicket = { ...input, id: nextId('tkt'), openedAt: now, updatedAt: now }
    const tickets = [ticket, ...customer.tickets]
    saveCustomer({ ...customer, tickets })
    return structuredClone(tickets)
  },

  async setTicketStatus(customerId, ticketId, status) {
    await simulateLatency(300)
    const customer = findCustomer(customerId)
    const tickets = customer.tickets.map((item) =>
      item.id === ticketId ? { ...item, status, updatedAt: new Date().toISOString() } : item,
    )
    saveCustomer({ ...customer, tickets })
    return structuredClone(tickets)
  },
}
