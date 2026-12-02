import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/constants/queryKeys'
import { notificationsService } from '@/features/notifications/services'
import { normalizeApiError } from '@/services/http/errors'

export function useNotificationsViewModel() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: queryKeys.notifications.list(),
    queryFn: () => notificationsService.list(),
    refetchInterval: 60_000,
  })

  const markAll = useMutation({
    mutationFn: () => notificationsService.markAllRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
  })

  const items = query.data ?? []

  return {
    items,
    unreadCount: items.filter((item) => !item.read).length,
    isLoading: query.isPending,
    errorMessage: query.error ? normalizeApiError(query.error).message : null,
    refetch: () => {
      void query.refetch()
    },
    markAllRead: () => markAll.mutate(),
    isMarkingRead: markAll.isPending,
  }
}
