import { createBrowserRouter, type RouteObject } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute } from '@/app/router/ProtectedRoute'
import { ModulePlaceholderPage } from '@/app/pages/ModulePlaceholderPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { ProductListPage } from '@/features/products/pages/ProductListPage'
import { ProductFormPage } from '@/features/products/pages/ProductFormPage'
import { CategoriesPage } from '@/features/categories/pages/CategoriesPage'
import { InventoryPage } from '@/features/inventory/pages/InventoryPage'
import { OrdersPage } from '@/features/orders/pages/OrdersPage'
import { OrderDetailPage } from '@/features/orders/pages/OrderDetailPage'
import { CustomersPage } from '@/features/customers/pages/CustomersPage'
import { CustomerDetailPage } from '@/features/customers/pages/CustomerDetailPage'
import { PromotionsPage } from '@/features/promotions/pages/PromotionsPage'
import { ReturnsPage } from '@/features/returns/pages/ReturnsPage'
import { ReviewsPage } from '@/features/reviews/pages/ReviewsPage'
import { NotFoundPage } from '@/app/pages/NotFoundPage'
import { RouteErrorPage } from '@/app/pages/RouteErrorPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { NAV_ITEMS } from '@/constants/navigation'
import { ROUTES } from '@/constants/routes'

const orderRoutes: RouteObject[] = [
  { index: true, element: <OrdersPage /> },
  { path: ':orderId', element: <OrderDetailPage /> },
]

const customerRoutes: RouteObject[] = [
  { index: true, element: <CustomersPage /> },
  { path: ':customerId', element: <CustomerDetailPage /> },
]

const productRoutes: RouteObject[] = [
  { index: true, element: <ProductListPage /> },
  { path: 'new', element: <ProductFormPage /> },
  { path: ':productId/edit', element: <ProductFormPage /> },
]

// Modules without a built screen yet render a placeholder.
const moduleRoutes: RouteObject[] = NAV_ITEMS.flatMap((item): RouteObject[] => {
  if (item.path === ROUTES.dashboard) return [{ index: true, element: <DashboardPage /> }]
  if (item.path === ROUTES.products) return [{ path: item.path.slice(1), children: productRoutes }]
  if (item.path === ROUTES.categories) return [{ path: item.path.slice(1), element: <CategoriesPage /> }]
  if (item.path === ROUTES.inventory) return [{ path: item.path.slice(1), element: <InventoryPage /> }]
  if (item.path === ROUTES.orders) return [{ path: item.path.slice(1), children: orderRoutes }]
  if (item.path === ROUTES.customers) return [{ path: item.path.slice(1), children: customerRoutes }]
  if (item.path === ROUTES.promotions) return [{ path: item.path.slice(1), element: <PromotionsPage /> }]
  if (item.path === ROUTES.reviews) return [{ path: item.path.slice(1), element: <ReviewsPage /> }]
  if (item.path === ROUTES.returns) return [{ path: item.path.slice(1), element: <ReturnsPage /> }]
  return [{ path: item.path.slice(1), element: <ModulePlaceholderPage title={item.label} /> }]
})

// Vite's BASE_URL ends in '/', React Router's basename must not.
const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

export const router = createBrowserRouter(
  [
  {
    path: ROUTES.login,
    element: <LoginPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: ROUTES.dashboard,
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    errorElement: <RouteErrorPage />,
    children: [...moduleRoutes, { path: '*', element: <NotFoundPage /> }],
  },
  ],
  { basename },
)
