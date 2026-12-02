import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Popover } from '@/components/ui/popover/Popover'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { ErrorState } from '@/components/ui/feedback/ErrorState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { STRINGS } from '@/constants/strings'
import { formatRelativeTime } from '@/lib/formatters'
import { cn } from '@/lib/cn'
import { useNotificationsViewModel } from '@/features/notifications/hooks/useNotificationsViewModel'
import styles from './NotificationPanel.module.scss'

export function NotificationPanel() {
  const vm = useNotificationsViewModel()
  const bellLabel =
    vm.unreadCount > 0
      ? `${STRINGS.layout.notifications} (${vm.unreadCount} ${STRINGS.common.unread})`
      : STRINGS.layout.notifications

  return (
    <Popover
      align="end"
      panelRole="dialog"
      panelClassName={styles.panel}
      renderTrigger={(api) => (
        <button type="button" className={styles.bell} aria-label={bellLabel} {...api.triggerProps}>
          <Bell size={20} aria-hidden="true" />
          {vm.unreadCount > 0 && (
            <span className={styles.badge} aria-hidden="true">
              {vm.unreadCount > 9 ? '9+' : vm.unreadCount}
            </span>
          )}
        </button>
      )}
      renderPanel={() => (
        <>
          <div className={styles.header}>
            <h2 className={styles.title}>{STRINGS.layout.notifications}</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={vm.markAllRead}
              disabled={vm.unreadCount === 0 || vm.isMarkingRead}
            >
              {STRINGS.layout.markAllRead}
            </Button>
          </div>
          <div className={styles.body}>
            {vm.isLoading ? (
              <div className={styles.loading}>
                <Skeleton height={14} />
                <Skeleton height={14} width="80%" />
                <Skeleton height={14} width="60%" />
              </div>
            ) : vm.errorMessage ? (
              <ErrorState description={vm.errorMessage} onRetry={vm.refetch} />
            ) : vm.items.length === 0 ? (
              <EmptyState title={STRINGS.layout.noNotifications} description="" />
            ) : (
              <ul className={styles.list}>
                {vm.items.map((item) => (
                  <li key={item.id} className={cn(styles.item, !item.read && styles.unread)}>
                    <span className={cn(styles.dot, styles[item.severity])} aria-hidden="true" />
                    <div className={styles.content}>
                      <p className={styles.itemTitle}>{item.title}</p>
                      <p className={styles.itemMessage}>{item.message}</p>
                      <time className={styles.time} dateTime={item.createdAt}>
                        {formatRelativeTime(item.createdAt)}
                      </time>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    />
  )
}
