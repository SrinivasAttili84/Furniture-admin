import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button/Button'
import { Checkbox } from '@/components/ui/checkbox/Checkbox'
import { Drawer } from '@/components/ui/drawer/Drawer'
import { Input } from '@/components/ui/input/Input'
import { Select } from '@/components/ui/select/Select'
import { Textarea } from '@/components/ui/textarea/Textarea'
import { STRINGS } from '@/constants/strings'
import shared from '@/features/customers/components/CustomerShared.module.scss'
import { addressFormSchema, ticketFormSchema, type AddressFormValues, type TicketFormValues } from '@/features/customers/schemas/customerSchemas'
import { TICKET_CHANNELS, TICKET_STATUSES, type AddressInput, type TicketInput } from '@/features/customers/types'
import type { Address } from '@/features/orders/types'

const A = STRINGS.customers.addressForm
const T = STRINGS.customers.ticketForm
const FORM_ID = 'customer-drawer-form'

interface AddressDrawerProps {
  address: Address | null
  open: boolean
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: AddressInput) => void
}

export function AddressDrawer({ address, open, isSaving, saveError, onClose, onSubmit }: AddressDrawerProps) {
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: address ?? { label: 'Home', name: '', phone: '', line1: '', line2: '', city: '', state: '', postcode: '', isDefault: false },
  })
  const { register, handleSubmit, formState } = form
  const { errors } = formState

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={address ? A.editTitle : A.createTitle}
      footer={
        <div className={shared.footer}>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            {STRINGS.common.cancel}
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSaving} disabled={isSaving}>
            {A.save}
          </Button>
        </div>
      }
    >
      <form id={FORM_ID} className={shared.formGrid} onSubmit={handleSubmit((values) => onSubmit({ ...values, line2: values.line2 }))} noValidate>
        <Input label={A.fields.label} error={errors.label?.message} {...register('label')} />
        <Input label={A.fields.name} error={errors.name?.message} {...register('name')} />
        <Input label={A.fields.phone} error={errors.phone?.message} {...register('phone')} />
        <Input label={A.fields.line1} error={errors.line1?.message} {...register('line1')} />
        <Input label={A.fields.line2} error={errors.line2?.message} {...register('line2')} />
        <Input label={A.fields.city} error={errors.city?.message} {...register('city')} />
        <Input label={A.fields.state} error={errors.state?.message} {...register('state')} />
        <Input label={A.fields.postcode} inputMode="numeric" error={errors.postcode?.message} {...register('postcode')} />
        <Checkbox label={A.fields.isDefault} {...register('isDefault')} />
        {saveError && (
          <p role="alert" className={shared.alert}>
            {saveError}
          </p>
        )}
      </form>
    </Drawer>
  )
}

interface TicketDrawerProps {
  open: boolean
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: TicketInput) => void
}

export function TicketDrawer({ open, isSaving, saveError, onClose, onSubmit }: TicketDrawerProps) {
  const form = useForm<TicketFormValues>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: { subject: '', channel: 'email', status: 'open', relatedOrderNumber: '', summary: '' },
  })
  const { register, handleSubmit, formState } = form
  const { errors } = formState

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={T.title}
      footer={
        <div className={shared.footer}>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            {STRINGS.common.cancel}
          </Button>
          <Button type="submit" form={FORM_ID} loading={isSaving} disabled={isSaving}>
            {T.save}
          </Button>
        </div>
      }
    >
      <form
        id={FORM_ID}
        className={shared.formGrid}
        onSubmit={handleSubmit((values) =>
          onSubmit({
            subject: values.subject,
            summary: values.summary,
            channel: values.channel,
            status: values.status,
            relatedOrderNumber: values.relatedOrderNumber ? values.relatedOrderNumber : null,
          }),
        )}
        noValidate
      >
        <p className={shared.muted}>{T.description}</p>
        <Input label={T.fields.subject} error={errors.subject?.message} {...register('subject')} />
        <Select
          label={T.fields.channel}
          options={TICKET_CHANNELS.map((channel) => ({ value: channel, label: STRINGS.customers.tickets.channels[channel] }))}
          error={errors.channel?.message}
          {...register('channel')}
        />
        <Select
          label={STRINGS.customers.tickets.columns.status}
          options={TICKET_STATUSES.map((status) => ({ value: status, label: STRINGS.customers.tickets.statuses[status] }))}
          error={errors.status?.message}
          {...register('status')}
        />
        <Input label={T.fields.order} placeholder="FL-260001" error={errors.relatedOrderNumber?.message} {...register('relatedOrderNumber')} />
        <Textarea label={T.fields.message} rows={4} error={errors.summary?.message} {...register('summary')} />
        {saveError && (
          <p role="alert" className={shared.alert}>
            {saveError}
          </p>
        )}
      </form>
    </Drawer>
  )
}
