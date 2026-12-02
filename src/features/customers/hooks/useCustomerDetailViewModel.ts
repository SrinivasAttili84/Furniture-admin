import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { STRINGS } from '@/constants/strings'
import { queryKeys } from '@/constants/queryKeys'
import { customerService } from '@/features/customers/services'
import type { AccountStatus, AddressInput, TicketInput, TicketStatus } from '@/features/customers/types'
import type { Address } from '@/features/orders/types'
import { normalizeApiError } from '@/services/http/errors'

const N = STRINGS.customers.notice

export type CustomerDrawer = { kind: 'address'; address: Address | null } | { kind: 'ticket' } | null

export function useCustomerDetailViewModel(customerId: string) {
  const queryClient = useQueryClient()
  const detail = useQuery({
    queryKey: queryKeys.customers.detail(customerId),
    queryFn: () => customerService.get(customerId),
    enabled: customerId !== '',
  })
  const [drawer, setDrawer] = useState<CustomerDrawer>(null)
  const [pendingStatus, setPendingStatus] = useState<AccountStatus | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  // Any change refreshes this profile and the customer list so segments and counts stay current.
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.customers.all })
  }
  const done = (message: string | null, closeDrawer = true) => {
    refresh()
    setNotice(message)
    if (closeDrawer) setDrawer(null)
  }

  const setStatus = useMutation({
    mutationFn: (status: AccountStatus) => customerService.setAccountStatus(customerId, status),
    onSuccess: () => {
      setPendingStatus(null)
      done(N.accountUpdated, false)
    },
  })
  const saveAddress = useMutation({
    mutationFn: ({ addressId, input }: { addressId: string | null; input: AddressInput }) => customerService.saveAddress(customerId, addressId, input),
    onSuccess: () => done(N.addressSaved),
  })
  const removeAddress = useMutation({
    mutationFn: (addressId: string) => customerService.removeAddress(customerId, addressId),
    onSuccess: () => done(N.addressRemoved, false),
  })
  const setDefaultAddress = useMutation({
    mutationFn: (addressId: string) => customerService.setDefaultAddress(customerId, addressId),
    onSuccess: () => done(N.defaultChanged, false),
  })
  const addTicket = useMutation({
    mutationFn: (input: TicketInput) => customerService.addTicket(customerId, input),
    onSuccess: () => done(N.ticketSaved),
  })
  const setTicketStatus = useMutation({
    mutationFn: ({ ticketId, status }: { ticketId: string; status: TicketStatus }) => customerService.setTicketStatus(customerId, ticketId, status),
    onSuccess: () => done(N.ticketUpdated, false),
  })

  const customer = detail.data
  const drawerError = [saveAddress, addTicket].map((item) => item.error).find(Boolean)
  const rowError = [setStatus, removeAddress, setDefaultAddress, setTicketStatus].map((item) => item.error).find(Boolean)

  return {
    customer,
    isLoading: detail.isPending,
    loadErrorMessage: detail.error ? normalizeApiError(detail.error).message : null,
    retry: () => void detail.refetch(),
    notice,
    dismissNotice: () => setNotice(null),
    drawer,
    openAddress: (address: Address | null) => setDrawer({ kind: 'address', address }),
    openTicket: () => setDrawer({ kind: 'ticket' }),
    closeDrawer: () => setDrawer(null),
    pendingStatus,
    requestStatus: (status: AccountStatus) => setPendingStatus(status),
    cancelStatus: () => setPendingStatus(null),
    confirmStatus: () => {
      if (pendingStatus) setStatus.mutate(pendingStatus)
    },
    mutations: { setStatus, saveAddress, removeAddress, setDefaultAddress, addTicket, setTicketStatus },
    isDrawerSaving: saveAddress.isPending || addTicket.isPending,
    drawerError: drawerError ? normalizeApiError(drawerError).message : null,
    rowError: rowError ? normalizeApiError(rowError).message : null,
    isRowBusy: removeAddress.isPending || setDefaultAddress.isPending || setTicketStatus.isPending,
    isStatusSaving: setStatus.isPending,
  }
}
