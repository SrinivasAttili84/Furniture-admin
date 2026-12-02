import type { DashboardService } from '@/features/dashboard/services/dashboardService'
import {
  countAtOrBefore,
  getMockDataset,
  MOCK_PRODUCTS,
  type MockDataset,
  type MockOrder,
} from '@/features/dashboard/services/mock/mockDashboardData'
import type {
  CategoryRevenue,
  CustomerActivity,
  DashboardSummary,
  InventoryAlert,
  RecentOrder,
  ResolvedDateRange,
  SalesOverview,
  TopProduct,
} from '@/features/dashboard/types'
import { parseDateKey } from '@/features/dashboard/utils/dateRange'
import { formatDateShort } from '@/lib/formatters'
import { simulateLatency } from '@/services/mock/simulateLatency'

const DAY_MS = 86_400_000
const WEEK_MS = 7 * DAY_MS
const RECENT_ORDER_LIMIT = 8
const ACTIVITY_LIMIT = 8
const TOP_PRODUCT_LIMIT = 5
const DAILY_GRANULARITY_MAX_DAYS = 31

interface Bounds {
  from: number
  to: number
}

function boundsOf(startKey: string, endKey: string): Bounds {
  const start = parseDateKey(startKey)
  const end = parseDateKey(endKey)
  return {
    from: start.getTime(),
    to: new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1).getTime() - 1,
  }
}

const isWithin = (value: number, bounds: Bounds): boolean => value >= bounds.from && value <= bounds.to

const ordersWithin = (orders: readonly MockOrder[], bounds: Bounds): MockOrder[] =>
  orders.filter((order) => isWithin(order.placedAt, bounds))

const returnsWithin = (orders: readonly MockOrder[], bounds: Bounds): MockOrder[] =>
  orders.filter((order) => order.returnRequestedAt !== null && isWithin(order.returnRequestedAt, bounds))

const sumAmounts = (orders: readonly MockOrder[]): number =>
  orders.reduce((total, order) => total + order.amount, 0)

function buildSalesOverview(
  range: ResolvedDateRange,
  current: Bounds,
  previous: Bounds,
  currentOrders: readonly MockOrder[],
  previousOrders: readonly MockOrder[],
): SalesOverview {
  const granularity = range.days <= DAILY_GRANULARITY_MAX_DAYS ? 'day' : 'week'
  const step = granularity === 'day' ? DAY_MS : WEEK_MS
  const count = granularity === 'day' ? range.days : Math.ceil(range.days / 7)

  const points = Array.from({ length: count }, (_, index) => ({
    label: formatDateShort(current.from + index * step),
    current: 0,
    previous: 0,
  }))

  for (const order of currentOrders) {
    const index = Math.floor((order.placedAt - current.from) / step)
    if (index >= 0 && index < count) points[index].current += order.amount
  }
  for (const order of previousOrders) {
    const index = Math.floor((order.placedAt - previous.from) / step)
    if (index >= 0 && index < count) points[index].previous += order.amount
  }

  return { granularity, points }
}

function buildCategoryRevenue(
  currentOrders: readonly MockOrder[],
  previousOrders: readonly MockOrder[],
): CategoryRevenue[] {
  const categories = Array.from(new Set(MOCK_PRODUCTS.map((product) => product.category)))
  const rows: CategoryRevenue[] = categories.map((category) => ({ category, current: 0, previous: 0, share: 0 }))
  const rowFor = (productIndex: number) => rows.find((row) => row.category === MOCK_PRODUCTS[productIndex].category)

  for (const order of currentOrders) {
    for (const item of order.items) {
      const row = rowFor(item.productIndex)
      if (row) row.current += item.lineAmount
    }
  }
  for (const order of previousOrders) {
    for (const item of order.items) {
      const row = rowFor(item.productIndex)
      if (row) row.previous += item.lineAmount
    }
  }

  const total = rows.reduce((sum, row) => sum + row.current, 0)
  for (const row of rows) {
    row.share = total > 0 ? Math.round((row.current / total) * 1000) / 10 : 0
  }
  return rows
}

function buildTopProducts(currentOrders: readonly MockOrder[]): TopProduct[] {
  const totals = MOCK_PRODUCTS.map(() => ({ unitsSold: 0, revenue: 0 }))
  for (const order of currentOrders) {
    for (const item of order.items) {
      totals[item.productIndex].unitsSold += item.quantity
      totals[item.productIndex].revenue += item.lineAmount
    }
  }

  return MOCK_PRODUCTS.map((product, index) => ({
    id: product.id,
    name: product.name,
    category: product.category,
    thumbnail: product.thumbnail,
    unitsSold: totals[index].unitsSold,
    revenue: totals[index].revenue,
  }))
    .filter((product) => product.unitsSold > 0)
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, TOP_PRODUCT_LIMIT)
}

function buildRecentOrders(data: MockDataset, currentOrders: readonly MockOrder[]): RecentOrder[] {
  return currentOrders
    .slice(-RECENT_ORDER_LIMIT)
    .reverse()
    .map((order): RecentOrder => ({
      id: order.orderNumber,
      orderNumber: order.orderNumber,
      customerName: data.customers[order.customerIndex].name,
      placedAt: new Date(order.placedAt).toISOString(),
      amount: order.amount,
      status: order.status,
    }))
}

function buildInventoryAlerts(): InventoryAlert[] {
  return MOCK_PRODUCTS.filter((product) => product.stock <= product.lowStockThreshold)
    .sort((a, b) => a.stock - b.stock)
    .map((product): InventoryAlert => ({
      id: product.id,
      productName: product.name,
      stock: product.stock,
      threshold: product.lowStockThreshold,
      severity: product.stock === 0 ? 'out' : 'low',
      warehouse: product.warehouse,
    }))
}

function buildCustomerActivity(
  data: MockDataset,
  current: Bounds,
  currentOrders: readonly MockOrder[],
): CustomerActivity[] {
  const orderEvents = currentOrders
    .slice(-12)
    .reverse()
    .map((order): CustomerActivity => ({
      id: `order-${order.orderNumber}`,
      type: 'order',
      customerName: data.customers[order.customerIndex].name,
      description: `placed order ${order.orderNumber}`,
      occurredAt: new Date(order.placedAt).toISOString(),
      amount: order.amount,
    }))

  const returnEvents = returnsWithin(currentOrders, current)
    .slice(-5)
    .reverse()
    .map((order): CustomerActivity => ({
      id: `return-${order.orderNumber}`,
      type: 'return',
      customerName: data.customers[order.customerIndex].name,
      description: `requested a return for ${order.orderNumber}`,
      occurredAt: new Date(order.returnRequestedAt ?? order.placedAt).toISOString(),
    }))

  const startIndex = countAtOrBefore(data.signupTimes, current.from - 1)
  const endIndex = countAtOrBefore(data.signupTimes, current.to)
  const signupEvents: CustomerActivity[] = []
  for (let index = endIndex - 1; index >= startIndex && signupEvents.length < 4; index--) {
    const customer = data.customers[index]
    signupEvents.push({
      id: `signup-${index}`,
      type: 'signup',
      customerName: customer.name,
      description: `signed up from ${customer.city}`,
      occurredAt: new Date(customer.signedUpAt).toISOString(),
    })
  }

  return [...orderEvents, ...returnEvents, ...signupEvents]
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
    .slice(0, ACTIVITY_LIMIT)
}

export const mockDashboardService: DashboardService = {
  async getSummary(range: ResolvedDateRange): Promise<DashboardSummary> {
    await simulateLatency(450)

    const data = getMockDataset()
    const current = boundsOf(range.start, range.end)
    const previous = boundsOf(range.previousStart, range.previousEnd)
    const currentOrders = ordersWithin(data.orders, current)
    const previousOrders = ordersWithin(data.orders, previous)

    return {
      kpis: {
        orders: { value: currentOrders.length, previous: previousOrders.length },
        revenue: { value: sumAmounts(currentOrders), previous: sumAmounts(previousOrders) },
        customers: {
          value: countAtOrBefore(data.signupTimes, current.to),
          previous: countAtOrBefore(data.signupTimes, previous.to),
        },
        returns: {
          value: returnsWithin(data.orders, current).length,
          previous: returnsWithin(data.orders, previous).length,
        },
      },
      salesOverview: buildSalesOverview(range, current, previous, currentOrders, previousOrders),
      categoryRevenue: buildCategoryRevenue(currentOrders, previousOrders),
      topProducts: buildTopProducts(currentOrders),
      recentOrders: buildRecentOrders(data, currentOrders),
      inventoryAlerts: buildInventoryAlerts(),
      customerActivity: buildCustomerActivity(data, current, currentOrders),
    }
  },
}
