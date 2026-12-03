export const queryKeys = {
  notifications: {
    all: ['notifications'] as const,
    list: () => [...queryKeys.notifications.all, 'list'] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    summary: (start: string, end: string) => [...queryKeys.dashboard.all, 'summary', start, end] as const,
  },
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (query: unknown) => [...queryKeys.products.lists(), query] as const,
    detail: (id: string) => [...queryKeys.products.all, 'detail', id] as const,
  },
  categories: {
    all: ['categories'] as const,
    list: () => [...queryKeys.categories.all, 'list'] as const,
  },
  inventory: {
    all: ['inventory'] as const,
    levels: (query: unknown) => [...queryKeys.inventory.all, 'levels', query] as const,
    warehouses: () => [...queryKeys.inventory.all, 'warehouses'] as const,
    transactions: (query: unknown) => [...queryKeys.inventory.all, 'transactions', query] as const,
    suppliers: () => [...queryKeys.inventory.all, 'suppliers'] as const,
    purchaseOrders: () => [...queryKeys.inventory.all, 'purchase-orders'] as const,
    products: () => [...queryKeys.inventory.all, 'products'] as const,
  },
  orders: {
    all: ['orders'] as const,
    lists: () => [...queryKeys.orders.all, 'list'] as const,
    list: (query: unknown) => [...queryKeys.orders.lists(), query] as const,
    detail: (id: string) => [...queryKeys.orders.all, 'detail', id] as const,
  },
  promotions: {
    all: ['promotions'] as const,
    coupons: () => [...queryKeys.promotions.all, 'coupons'] as const,
    campaigns: () => [...queryKeys.promotions.all, 'campaigns'] as const,
  },
  returns: {
    all: ['returns'] as const,
    lists: () => [...queryKeys.returns.all, 'list'] as const,
    list: (query: unknown) => [...queryKeys.returns.lists(), query] as const,
  },
  reviews: {
    all: ['reviews'] as const,
    list: (query: unknown) => [...queryKeys.reviews.all, 'reviews', query] as const,
    questions: (query: unknown) => [...queryKeys.reviews.all, 'questions', query] as const,
  },
  customers: {
    all: ['customers'] as const,
    lists: () => [...queryKeys.customers.all, 'list'] as const,
    list: (query: unknown) => [...queryKeys.customers.lists(), query] as const,
    detail: (id: string) => [...queryKeys.customers.all, 'detail', id] as const,
  },
} as const
