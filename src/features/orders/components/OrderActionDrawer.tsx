import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button/Button'
import { Drawer } from '@/components/ui/drawer/Drawer'
import { Select } from '@/components/ui/select/Select'
import { Textarea } from '@/components/ui/textarea/Textarea'
import { STRINGS } from '@/constants/strings'
import {
  cancelFormSchema,
  returnFormSchema,
  shipFormSchema,
  statusFormSchema,
  type CancelFormValues,
  type ReturnFormValues,
  type ShipFormValues,
  type StatusFormValues,
} from '@/features/orders/schemas/orderSchemas'
import type { OrderAction } from '@/features/orders/hooks/useOrderDetailViewModel'
import {
  CANCEL_REASONS,
  CARRIERS,
  RETURN_REASONS,
  type CancelInput,
  type Order,
  type OrderStatus,
  type ResolveReturnInput,
  type ReturnInput,
  type ShipInput,
  type StatusUpdateInput,
} from '@/features/orders/types'
import shared from '@/features/orders/components/OrderShared.module.scss'

const D = STRINGS.orders.drawers
const FORM_ID = 'order-action-form'

interface OrderActionDrawerProps {
  action: OrderAction | null
  order: Order
  statusOptions: OrderStatus[]
  returnId: string | null
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onStatus: (input: StatusUpdateInput) => void
  onShip: (input: ShipInput) => void
  onCancel: (input: CancelInput) => void
  onRequestReturn: (input: ReturnInput) => void
  onResolveReturn: (input: ResolveReturnInput) => void
}

const TITLES: Record<OrderAction, string> = {
  status: D.status.title,
  ship: D.ship.title,
  cancel: D.cancel.title,
  returnRequest: D.returnRequest.title,
  resolveReturn: D.resolveReturn.title,
}

function StatusForm({ options, onSubmit }: { options: OrderStatus[]; onSubmit: (input: StatusUpdateInput) => void }) {
  const first = (options[0] ?? 'confirmed') as StatusFormValues['status']
  const form = useForm<StatusFormValues>({ resolver: zodResolver(statusFormSchema), defaultValues: { status: first, note: '' } })
  const { register, handleSubmit, formState } = form
  const choices = options.map((status) => ({ value: status, label: STRINGS.orders.statuses[status] }))
  return (
    <form id={FORM_ID} className={shared.formGrid} onSubmit={handleSubmit((values) => onSubmit({ status: values.status, note: values.note }))} noValidate>
      <p className={shared.muted}>{D.status.description}</p>
      <Select label={D.status.field} options={choices} error={formState.errors.status?.message} {...register('status')} />
      <Textarea label={D.status.note} rows={3} error={formState.errors.note?.message} {...register('note')} />
    </form>
  )
}

function ShipForm({ onSubmit }: { onSubmit: (input: ShipInput) => void }) {
  const form = useForm<ShipFormValues>({ resolver: zodResolver(shipFormSchema), defaultValues: { carrier: CARRIERS[0] } })
  const { register, handleSubmit, formState } = form
  return (
    <form id={FORM_ID} className={shared.formGrid} onSubmit={handleSubmit((values) => onSubmit({ carrier: values.carrier }))} noValidate>
      <p className={shared.muted}>{D.ship.description}</p>
      <Select
        label={D.ship.carrier}
        options={CARRIERS.map((carrier) => ({ value: carrier, label: carrier }))}
        error={formState.errors.carrier?.message}
        {...register('carrier')}
      />
    </form>
  )
}

function CancelForm({ onSubmit }: { onSubmit: (input: CancelInput) => void }) {
  const form = useForm<CancelFormValues>({ resolver: zodResolver(cancelFormSchema), defaultValues: { reason: 'customer_request', note: '' } })
  const { register, handleSubmit, formState } = form
  return (
    <form id={FORM_ID} className={shared.formGrid} onSubmit={handleSubmit((values) => onSubmit({ reason: values.reason, note: values.note }))} noValidate>
      <p className={shared.muted}>{D.cancel.description}</p>
      <Select
        label={D.cancel.reason}
        options={CANCEL_REASONS.map((reason) => ({ value: reason, label: STRINGS.orders.cancelReasons[reason] }))}
        error={formState.errors.reason?.message}
        {...register('reason')}
      />
      <Textarea label={D.cancel.note} rows={3} error={formState.errors.note?.message} {...register('note')} />
    </form>
  )
}

function ReturnRequestForm({ onSubmit }: { onSubmit: (input: ReturnInput) => void }) {
  const form = useForm<ReturnFormValues>({ resolver: zodResolver(returnFormSchema), defaultValues: { reason: 'damaged', note: '' } })
  const { register, handleSubmit, formState } = form
  return (
    <form id={FORM_ID} className={shared.formGrid} onSubmit={handleSubmit((values) => onSubmit({ reason: values.reason, note: values.note }))} noValidate>
      <p className={shared.muted}>{D.returnRequest.description}</p>
      <Select
        label={D.returnRequest.reason}
        options={RETURN_REASONS.map((reason) => ({ value: reason, label: STRINGS.orders.returnReasons[reason] }))}
        error={formState.errors.reason?.message}
        {...register('reason')}
      />
      <Textarea label={D.returnRequest.note} rows={3} error={formState.errors.note?.message} {...register('note')} />
    </form>
  )
}

export function OrderActionDrawer(props: OrderActionDrawerProps) {
  const { action, order, statusOptions, returnId, isSaving, saveError, onClose } = props
  const pendingReturn = order.returns.find((item) => item.id === returnId)

  const footer = (() => {
    if (action === 'resolveReturn' && pendingReturn) {
      return (
        <div className={shared.footer}>
          <Button variant="outline" onClick={() => props.onResolveReturn({ returnId: pendingReturn.id, decision: 'reject' })} disabled={isSaving}>
            {D.resolveReturn.submitReject}
          </Button>
          <Button onClick={() => props.onResolveReturn({ returnId: pendingReturn.id, decision: 'approve' })} loading={isSaving} disabled={isSaving}>
            {D.resolveReturn.submitApprove}
          </Button>
        </div>
      )
    }
    if (action === 'status' && statusOptions.length === 0) return null
    return (
      <div className={shared.footer}>
        <Button variant="outline" onClick={onClose} disabled={isSaving}>
          {action === 'cancel' ? D.cancel.keep : STRINGS.common.cancel}
        </Button>
        <Button type="submit" form={FORM_ID} loading={isSaving} disabled={isSaving} variant={action === 'cancel' ? 'danger' : 'primary'}>
          {action === 'status' ? D.status.submit : action === 'ship' ? D.ship.submit : action === 'cancel' ? D.cancel.submit : action === 'returnRequest' ? D.returnRequest.submit : ''}
        </Button>
      </div>
    )
  })()

  return (
    <Drawer open={action !== null} onClose={onClose} title={action ? TITLES[action] : ''} footer={footer}>
      {action === 'status' && (statusOptions.length === 0 ? <p className={shared.muted}>{D.status.none}</p> : <StatusForm key="status" options={statusOptions} onSubmit={props.onStatus} />)}
      {action === 'ship' && <ShipForm key="ship" onSubmit={props.onShip} />}
      {action === 'cancel' && <CancelForm key="cancel" onSubmit={props.onCancel} />}
      {action === 'returnRequest' && <ReturnRequestForm key="return" onSubmit={props.onRequestReturn} />}
      {action === 'resolveReturn' && pendingReturn && (
        <div className={shared.formGrid}>
          <p className={shared.muted}>{D.resolveReturn.description}</p>
          <dl className={shared.definitions}>
            <dt>{STRINGS.orders.detail.returns.reason}</dt>
            <dd>{STRINGS.orders.returnReasons[pendingReturn.reason]}</dd>
            <dt>{D.returnRequest.note}</dt>
            <dd>{pendingReturn.note}</dd>
          </dl>
        </div>
      )}
      {saveError && (
        <p role="alert" className={shared.alert}>
          {saveError}
        </p>
      )}
    </Drawer>
  )
}
