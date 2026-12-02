export type NotificationSeverity = 'info' | 'success' | 'warning' | 'danger'

export interface AppNotification {
  id: string
  title: string
  message: string
  severity: NotificationSeverity
  createdAt: string
  read: boolean
}
