import type { AppNotification } from '@/features/notifications/types'
import type { NotificationsService } from '@/features/notifications/services/notificationsService'
import { simulateLatency } from '@/services/mock/simulateLatency'

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

// In-memory mock store that behaves like a server: writes persist for the session only.
let notifications: AppNotification[] = [
  {
    id: 'ntf_001',
    title: 'New order received',
    message: 'Order #FL1002458 from Priya Sharma (₹48,999).',
    severity: 'success',
    createdAt: minutesAgo(5),
    read: false,
  },
  {
    id: 'ntf_002',
    title: 'Low stock alert',
    message: 'Modern Sofa has only 5 units left in the main warehouse.',
    severity: 'warning',
    createdAt: minutesAgo(40),
    read: false,
  },
  {
    id: 'ntf_003',
    title: 'Return request awaiting review',
    message: 'Return for order #FL1002410 needs a decision.',
    severity: 'info',
    createdAt: minutesAgo(180),
    read: true,
  },
  {
    id: 'ntf_004',
    title: 'Coupon expired',
    message: 'FESTIVE25 expired on Nov 30, 2026.',
    severity: 'danger',
    createdAt: minutesAgo(1440),
    read: true,
  },
]

export const mockNotificationsService: NotificationsService = {
  async list() {
    await simulateLatency(400)
    return notifications.map((item) => ({ ...item }))
  },
  async markAllRead() {
    await simulateLatency(250)
    notifications = notifications.map((item) => ({ ...item, read: true }))
  },
}
