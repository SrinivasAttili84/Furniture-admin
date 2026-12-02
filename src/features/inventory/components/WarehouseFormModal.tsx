import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Checkbox } from '@/components/ui/checkbox/Checkbox'
import { Input } from '@/components/ui/input/Input'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import { warehouseFormSchema, type WarehouseFormValues } from '@/features/inventory/schemas/inventorySchemas'
import { WAREHOUSE_TYPES, type Warehouse, type WarehouseInput } from '@/features/inventory/types'
import { FormModalFrame } from './FormModalFrame'
import shared from './InventoryShared.module.scss'

const F = STRINGS.inventory.warehouseForm

interface WarehouseFormModalProps {
  initial: Warehouse | null
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: WarehouseInput) => void
}

export function WarehouseFormModal({ initial, isSaving, saveError, onClose, onSubmit }: WarehouseFormModalProps) {
  const form = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseFormSchema),
    defaultValues: initial ?? {
      code: '',
      name: '',
      city: '',
      state: '',
      type: 'own',
      capacityUnits: 1000,
      managerName: '',
      phone: '',
      isActive: true,
    },
  })
  const { register, handleSubmit, formState } = form
  const { errors } = formState
  const formId = 'warehouse-form'

  return (
    <FormModalFrame
      formId={formId}
      title={initial ? F.editTitle : F.createTitle}
      description=""
      submitLabel={F.save}
      isSaving={isSaving}
      saveError={saveError}
      onClose={onClose}
      onSubmit={() => void handleSubmit(onSubmit)()}
    >
      <Input label={F.fields.code} hint={F.hints.code} error={errors.code?.message} {...register('code')} />
      <Input label={F.fields.name} error={errors.name?.message} {...register('name')} />
      <Input label={F.fields.city} error={errors.city?.message} {...register('city')} />
      <Input label={F.fields.state} error={errors.state?.message} {...register('state')} />
      <Select
        label={F.fields.type}
        options={WAREHOUSE_TYPES.map((type) => ({ value: type, label: STRINGS.inventory.warehouses.types[type] }))}
        error={errors.type?.message}
        {...register('type')}
      />
      <Input
        label={F.fields.capacityUnits}
        type="number"
        inputMode="numeric"
        min={1}
        error={errors.capacityUnits?.message}
        {...register('capacityUnits', { valueAsNumber: true })}
      />
      <Input label={F.fields.managerName} error={errors.managerName?.message} {...register('managerName')} />
      <Input label={F.fields.phone} error={errors.phone?.message} {...register('phone')} />
      <div className={shared.span2}>
        <Checkbox label={F.fields.isActive} hint={F.hints.isActive} {...register('isActive')} />
      </div>
    </FormModalFrame>
  )
}
