import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { STRINGS } from '@/constants/strings'
import { queryKeys } from '@/constants/queryKeys'
import { orderService } from '@/features/orders/services'
import type {
  CancelInput,
  Order,
  ResolveReturnInput,
  ReturnInput,
  ShipInput,
  StatusUpdateInput,
} from '@/features/orders/types'
import { canCancel, TRANSITIONS } from '@/features/orders/utils/orderMath'
import { normalizeApiError } from '@/services/http/errors'

const N = STRINGS.orders.notice

export type OrderAction = 'status' | 'ship' | 'cancel' | 'returnRequest' | 'resolveReturn'

export function useOrderDetailViewModel(orderId: string) {
  const queryClient = useQueryClient()
  const detail = useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: () => orderService.get(orderId),
    enabled: orderId !== '',
  })
  const [action, setAction] = useState<OrderAction | null>(null)
  const [returnId, setReturnId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const order = detail.data

  // Every successful change replaces the cached order and refreshes the list, so both screens agree.
  const onDone = (message: string) => (updated: Order) => {
    queryClient.setQueryData(queryKeys.orders.detail(orderId), updated)
    void queryClient.invalidateQueries({ queryKey: queryKeys.orders.lists() })
    setNotice(message)
    setAction(null)
    setReturnId(null)
  }

  const updateStatus = useMutation({
    mutationFn: (input: StatusUpdateInput) => orderService.updateStatus(orderId, input),
    onSuccess: onDone(N.statusUpdated),
  })
  const ship = useMutation({
    mutationFn: (input: ShipInput) => orderService.ship(orderId, input),
    onSuccess: onDone(N.shipped),
  })
  const cancel = useMutation({
    mutationFn: (input: CancelInput) => orderService.cancel(orderId, input),
    onSuccess: onDone(N.cancelled),
  })
  const requestReturn = useMutation({
    mutationFn: (input: ReturnInput) => orderService.requestReturn(orderId, input),
    onSuccess: onDone(N.returnRequested),
  })
  const resolveReturn = useMutation({
    mutationFn: (input: ResolveReturnInput) => orderService.resolveReturn(orderId, input),
    onSuccess: (updated, input) => onDone(input.decision === 'approve' ? N.returnApproved : N.returnRejected)(updated),
  })

  // The status drawer lists only the moves that do not have their own drawer (ship and cancel).
  const statusOptions = order
    ? TRANSITIONS[order.status].filter((status) => status !== 'shipped' && status !== 'cancelled' && status !== 'returned')
    : []
  const openReturnRequest = order?.returns.some((item) => item.status === 'requested') ?? false

  const actionErrors = (...mutations: { error: unknown }[]) => {
    const failed = mutations.find((item) => item.error)
    return failed ? normalizeApiError(failed.error).message : null
  }

  return {
    order,
    isLoading: detail.isPending,
    loadErrorMessage: detail.error ? normalizeApiError(detail.error).message : null,
    retry: () => void detail.refetch(),
    notice,
    dismissNotice: () => setNotice(null),
    action,
    openAction: (next: OrderAction, options?: { returnId?: string }) => {
      setAction(next)
      setReturnId(options?.returnId ?? null)
    },
    closeAction: () => {
      setAction(null)
      setReturnId(null)
    },
    activeReturnId: returnId,
    statusOptions,
    canShip: order?.status === 'packed',
    canCancel: order ? canCancel(order.status) : false,
    canLogReturn: order?.status === 'delivered' && !openReturnRequest,
    hasOpenReturn: openReturnRequest,
    mutations: { updateStatus, ship, cancel, requestReturn, resolveReturn },
    isSaving: updateStatus.isPending || ship.isPending || cancel.isPending || requestReturn.isPending || resolveReturn.isPending,
    saveError: actionErrors(updateStatus, ship, cancel, requestReturn, resolveReturn),
  }
}
