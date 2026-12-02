import type { LucideIcon } from 'lucide-react'

export type DashboardRangeKey = '7d' | '30d' | '90d' | 'ytd' | 'custom'

// URL-backed filter state. Dates are local calendar days in yyyy-mm-dd form.
export interface DashboardFilter {
  range: DashboardRangeKey
  from?: string
  to?: string
}

export interface ResolvedDateRange {
  key: DashboardRangeKey
  start: string
  end: string
  previousStart: string
  previousEnd: string
  days: number
}

export interface KpiMetric {
  value: number
  previous: number
}

export interface SalesPoint {
  label: string
  current: number
  previous: number
}

export interface SalesOverview {
  granularity: 'day' | 'week'
  points: SalesPoint[]
}

export interface CategoryRevenue {
  category: string
  current: number
  previous: number
  share: number
}

export interface TopProduct {
  id: string
  name: string
  category: string
  thumbnail: string | null
  unitsSold: number
  revenue: number
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'returned'

export interface RecentOrder {
  id: string
  orderNumber: string
  customerName: string
  placedAt: string
  amount: number
  status: OrderStatus
}

export interface InventoryAlert {
  id: string
  productName: string
  stock: number
  threshold: number
  severity: 'out' | 'low'
  warehouse: string
}

export type CustomerActivityType = 'order' | 'signup' | 'return'

export interface CustomerActivity {
  id: string
  type: CustomerActivityType
  customerName: string
  description: string
  occurredAt: string
  amount?: number
}

export interface DashboardSummary {
  kpis: {
    orders: KpiMetric
    revenue: KpiMetric
    customers: KpiMetric
    returns: KpiMetric
  }
  salesOverview: SalesOverview
  categoryRevenue: CategoryRevenue[]
  topProducts: TopProduct[]
  recentOrders: RecentOrder[]
  inventoryAlerts: InventoryAlert[]
  customerActivity: CustomerActivity[]
}

export interface KpiCardModel {
  id: 'orders' | 'revenue' | 'customers' | 'returns'
  label: string
  valueText: string
  changeText: string
  trend: 'up' | 'down' | 'flat'
  tone: 'positive' | 'negative' | 'neutral'
  comparisonLabel: string
  icon: LucideIcon
  to: string
}
