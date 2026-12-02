import { env } from '@/config/env'
import type { NotificationsService } from '@/features/notifications/services/notificationsService'
import { httpNotificationsService } from '@/features/notifications/services/httpNotificationsService'
import { mockNotificationsService } from '@/features/notifications/services/mockNotificationsService'

export const notificationsService: NotificationsService = env.useMockServices
  ? mockNotificationsService
  : httpNotificationsService
