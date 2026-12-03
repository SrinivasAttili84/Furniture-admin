import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button/Button'
import { Modal } from '@/components/ui/modal/Modal'
import { Select } from '@/components/ui/select/Select'
import { Textarea } from '@/components/ui/textarea/Textarea'
import { STRINGS } from '@/constants/strings'
import type { OrderSummary } from '@/features/orders/types'
import { returnCaseFormSchema, type ReturnCaseFormValues } from '@/features/returns/schemas/returnCaseSchema'
import { DAMAGE_REASONS, REPLACEMENT_REASONS, type ReturnCaseCreateInput } from '@/features/returns/types'
import shared from '@/features/returns/components/ReturnsShared.module.scss'

const R = STRINGS.returns
const F = R.form

interface ReturnCaseFormModalProps {
  orders: OrderSummary[]
  ordersLoading: boolean
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: ReturnCaseCreateInput) => void
}

export function ReturnCaseFormModal({ orders, ordersLoading, isSaving, saveError, onClose, onSubmit }: ReturnCaseFormModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ReturnCaseFormValues>({
    resolver: zodResolver(returnCaseFormSchema),
    defaultValues: { orderId: '', type: 'replacement', reason: 'wrong_item', note: '' },
    mode: 'onTouched',
  })

  const type = watch('type')
  const reasons: readonly string[] = type === 'damage' ? DAMAGE_REASONS : REPLACEMENT_REASONS

  const submit = handleSubmit((values) => {
    onSubmit({
      orderId: values.orderId,
      type: values.type,
      reason: values.reason as ReturnCaseCreateInput['reason'],
      note: values.note.trim(),
    })
  })

  const orderOptions = orders.map((order) => ({ value: order.id, label: `${order.orderNumber} · ${order.customerName}` }))

  return (
    <Modal open onClose={onClose} title={F.title} description={F.description} size="md">
      <form onSubmit={submit} noValidate>
        <div className={shared.formGrid}>
          <div className={shared.full}>
            <Select
              label={F.fields.order}
              options={orderOptions.length ? [{ value: '', label: ordersLoading ? '…' : '—' }, ...orderOptions] : [{ value: '', label: F.noOrders }]}
              error={errors.orderId?.message}
              {...register('orderId')}
            />
            <p className={shared.muted}>{F.hints.order}</p>
          </div>
          <Select
            label={F.fields.type}
            options={[
              { value: 'replacement', label: R.types.replacement },
              { value: 'damage', label: R.types.damage },
            ]}
            error={errors.type?.message}
            {...register('type')}
          />
          <Select
            label={F.fields.reason}
            options={reasons.map((reason) => ({ value: reason, label: R.reasons[reason as keyof typeof R.reasons] }))}
            error={errors.reason?.message}
            {...register('reason')}
          />
          <div className={shared.full}>
            <Textarea label={F.fields.note} rows={3} hint={F.hints.note} error={errors.note?.message} {...register('note')} />
          </div>
        </div>

        {saveError && (
          <p role="alert" className={shared.formError}>
            {saveError}
          </p>
        )}

        <div className={shared.footer}>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            {F.cancel}
          </Button>
          <Button type="submit" loading={isSaving} disabled={isSaving}>
            {isSaving ? F.saving : F.save}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
