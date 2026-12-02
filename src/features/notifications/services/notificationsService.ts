import type { AppNotification } from '@/features/notifications/types'

export interface NotificationsService {
  list(): Promise<AppNotification[]>
  markAllRead(): Promise<void>
}
