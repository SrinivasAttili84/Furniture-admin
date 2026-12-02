import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Package,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tags,
  Ticket,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react'
import { ROUTES } from '@/constants/routes'
import { STRINGS } from '@/constants/strings'

export interface NavItem {
  id: string
  label: string
  path: string
  icon: LucideIcon
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: 'dashboard', label: STRINGS.nav.dashboard, path: ROUTES.dashboard, icon: LayoutDashboard },
  { id: 'products', label: STRINGS.nav.products, path: ROUTES.products, icon: Package },
  { id: 'categories', label: STRINGS.nav.categories, path: ROUTES.categories, icon: Tags },
  { id: 'inventory', label: STRINGS.nav.inventory, path: ROUTES.inventory, icon: Warehouse },
  { id: 'orders', label: STRINGS.nav.orders, path: ROUTES.orders, icon: ShoppingCart },
  { id: 'deliveries', label: STRINGS.nav.deliveries, path: ROUTES.deliveries, icon: Truck },
  { id: 'customers', label: STRINGS.nav.customers, path: ROUTES.customers, icon: Users },
  { id: 'promotions', label: STRINGS.nav.promotions, path: ROUTES.promotions, icon: Ticket },
  { id: 'reviews', label: STRINGS.nav.reviews, path: ROUTES.reviews, icon: Star },
  { id: 'returns', label: STRINGS.nav.returns, path: ROUTES.returns, icon: RotateCcw },
  { id: 'websiteContent', label: STRINGS.nav.websiteContent, path: ROUTES.websiteContent, icon: FileText },
  { id: 'reports', label: STRINGS.nav.reports, path: ROUTES.reports, icon: BarChart3 },
  { id: 'adminUsers', label: STRINGS.nav.adminUsers, path: ROUTES.adminUsers, icon: ShieldCheck },
  { id: 'settings', label: STRINGS.nav.settings, path: ROUTES.settings, icon: Settings },
]
