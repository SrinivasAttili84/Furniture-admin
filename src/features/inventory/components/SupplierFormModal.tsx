import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Checkbox } from '@/components/ui/checkbox/Checkbox'
import { Input } from '@/components/ui/input/Input'
import { STRINGS } from '@/constants/strings'
import { supplierFormSchema, type SupplierFormValues } from '@/features/inventory/schemas/inventorySchemas'
import type { Supplier, SupplierInput } from '@/features/inventory/types'
import { FormModalFrame } from './FormModalFrame'
import shared from './InventoryShared.module.scss'

const F = STRINGS.inventory.supplierForm

interface SupplierFormModalProps {
  initial: Supplier | null
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: SupplierInput) => void
}

export function SupplierFormModal({ initial, isSaving, saveError, onClose, onSubmit }: SupplierFormModalProps) {
  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: initial
      ? { ...initial }
      : {
          name: '',
          contactName: '',
          email: '',
          phone: '',
          gstin: '',
          city: '',
          state: '',
          leadTimeDays: 7,
          paymentTerms: '',
          isActive: true,
        },
  })
  const { register, handleSubmit, formState } = form
  const { errors } = formState

  return (
    <FormModalFrame
      formId="supplier-form"
      title={initial ? F.editTitle : F.createTitle}
      description=""
      submitLabel={F.save}
      isSaving={isSaving}
      saveError={saveError}
      onClose={onClose}
      onSubmit={() => void handleSubmit(onSubmit)()}
    >
      <Input label={F.fields.name} error={errors.name?.message} wrapperClassName={shared.span2} {...register('name')} />
      <Input label={F.fields.contactName} error={errors.contactName?.message} {...register('contactName')} />
      <Input label={F.fields.email} type="email" error={errors.email?.message} {...register('email')} />
      <Input label={F.fields.phone} error={errors.phone?.message} {...register('phone')} />
      <Input label={F.fields.gstin} hint={F.hints.gstin} error={errors.gstin?.message} {...register('gstin')} />
      <Input label={F.fields.city} error={errors.city?.message} {...register('city')} />
      <Input label={F.fields.state} error={errors.state?.message} {...register('state')} />
      <Input
        label={F.fields.leadTimeDays}
        type="number"
        inputMode="numeric"
        min={0}
        hint={F.hints.leadTime}
        error={errors.leadTimeDays?.message}
        {...register('leadTimeDays', { valueAsNumber: true })}
      />
      <Input label={F.fields.paymentTerms} error={errors.paymentTerms?.message} {...register('paymentTerms')} />
      <div className={shared.span2}>
        <Checkbox label={F.fields.isActive} hint={F.hints.isActive} {...register('isActive')} />
      </div>
    </FormModalFrame>
  )
}
