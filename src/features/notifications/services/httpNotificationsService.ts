import { ENDPOINTS } from '@/services/endpoints'
import { getRequest, postRequest } from '@/services/http/apiClient'
import type { AppNotification } from '@/features/notifications/types'
import type { NotificationsService } from '@/features/notifications/services/notificationsService'

// Ready for the FastAPI backend; inactive while mock services are enabled.
export const httpNotificationsService: NotificationsService = {
  list: () => getRequest<AppNotification[]>(ENDPOINTS.notifications.list),
  async markAllRead() {
    await postRequest<unknown>(ENDPOINTS.notifications.markAllRead)
  },
}
