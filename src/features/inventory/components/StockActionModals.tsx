import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/input/Input'
import { Select } from '@/components/ui/select/Select'
import { Textarea } from '@/components/ui/textarea/Textarea'
import { STRINGS } from '@/constants/strings'
import {
  adjustFormSchema,
  damageFormSchema,
  transferFormSchema,
  writeOffFormSchema,
  type AdjustFormValues,
  type DamageFormValues,
  type TransferFormValues,
  type WriteOffFormValues,
} from '@/features/inventory/schemas/inventorySchemas'
import { ADJUSTMENT_REASONS, DAMAGE_CAUSES, type ProductOption, type StockLevelRow, type Warehouse } from '@/features/inventory/types'
import shared from './InventoryShared.module.scss'
import { FormModalFrame } from './FormModalFrame'

const I = STRINGS.inventory
const A = I.adjust
const T = I.transfer
const DM = I.damage
const W = I.writeOff

interface CommonProps {
  products: ProductOption[]
  warehouses: Warehouse[]
  levels: StockLevelRow[]
  isSaving: boolean
  saveError: string | null
  onClose: () => void
}

const productChoices = (products: ProductOption[]) => [
  { value: '', label: I.choose },
  ...products.map((product) => ({ value: product.id, label: `${product.name} (${product.sku})` })),
]

const warehouseChoices = (warehouses: Warehouse[]) => [
  { value: '', label: I.choose },
  ...warehouses.filter((item) => item.isActive).map((item) => ({ value: item.id, label: `${item.name} (${item.code})` })),
]

const availableAt = (levels: StockLevelRow[], productId: string, warehouseId: string): number =>
  levels.find((row) => row.productId === productId && row.warehouseId === warehouseId)?.available ?? 0

export function AdjustStockModal({
  initial,
  onSubmit,
  ...common
}: CommonProps & { initial: { productId?: string; warehouseId?: string }; onSubmit: (values: AdjustFormValues) => void }) {
  const form = useForm<AdjustFormValues>({
    resolver: zodResolver(adjustFormSchema),
    defaultValues: {
      productId: initial.productId ?? '',
      warehouseId: initial.warehouseId ?? '',
      direction: 'increase',
      quantity: 0,
      reason: 'count_correction',
      note: '',
    },
  })
  const { register, handleSubmit, control, formState } = form
  const { errors } = formState
  const productId = useWatch({ control, name: 'productId' })
  const warehouseId = useWatch({ control, name: 'warehouseId' })
  const direction = useWatch({ control, name: 'direction' })
  const available = availableAt(common.levels, productId, warehouseId)

  return (
    <FormModalFrame
      formId="adjust-stock-form"
      title={A.title}
      description={A.description}
      submitLabel={A.submit}
      isSaving={common.isSaving}
      saveError={common.saveError}
      onClose={common.onClose}
      onSubmit={() => void handleSubmit(onSubmit)()}
    >
      <Select label={A.fields.product} options={productChoices(common.products)} error={errors.productId?.message} {...register('productId')} />
      <Select label={A.fields.warehouse} options={warehouseChoices(common.warehouses)} error={errors.warehouseId?.message} {...register('warehouseId')} />
      <Select
        label={A.fields.direction}
        options={[
          { value: 'increase', label: A.fields.increase },
          { value: 'decrease', label: A.fields.decrease },
        ]}
        {...register('direction')}
      />
      <Input
        label={A.fields.quantity}
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        hint={direction === 'decrease' ? A.hint(available) : undefined}
        error={errors.quantity?.message}
        {...register('quantity', { valueAsNumber: true })}
      />
      <Select
        label={A.fields.reason}
        options={ADJUSTMENT_REASONS.map((reason) => ({ value: reason, label: A.reasons[reason] }))}
        error={errors.reason?.message}
        wrapperClassName={shared.span2}
        {...register('reason')}
      />
      <Textarea label={A.fields.note} rows={2} wrapperClassName={shared.span2} error={errors.note?.message} {...register('note')} />
    </FormModalFrame>
  )
}

export function TransferStockModal({
  initial,
  onSubmit,
  ...common
}: CommonProps & { initial: { productId?: string; fromWarehouseId?: string }; onSubmit: (values: TransferFormValues) => void }) {
  const form = useForm<TransferFormValues>({
    resolver: zodResolver(transferFormSchema),
    defaultValues: {
      productId: initial.productId ?? '',
      fromWarehouseId: initial.fromWarehouseId ?? '',
      toWarehouseId: '',
      quantity: 0,
      note: '',
    },
  })
  const { register, handleSubmit, control, formState } = form
  const { errors } = formState
  const productId = useWatch({ control, name: 'productId' })
  const fromWarehouseId = useWatch({ control, name: 'fromWarehouseId' })
  const available = availableAt(common.levels, productId, fromWarehouseId)

  return (
    <FormModalFrame
      formId="transfer-stock-form"
      title={T.title}
      description={T.description}
      submitLabel={T.submit}
      isSaving={common.isSaving}
      saveError={common.saveError}
      onClose={common.onClose}
      onSubmit={() => void handleSubmit(onSubmit)()}
    >
      <Select label={T.fields.product} options={productChoices(common.products)} error={errors.productId?.message} wrapperClassName={shared.span2} {...register('productId')} />
      <Select label={T.fields.from} options={warehouseChoices(common.warehouses)} error={errors.fromWarehouseId?.message} {...register('fromWarehouseId')} />
      <Select label={T.fields.to} options={warehouseChoices(common.warehouses)} error={errors.toWarehouseId?.message} {...register('toWarehouseId')} />
      <Input
        label={T.fields.quantity}
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        hint={T.hint(available)}
        error={errors.quantity?.message}
        {...register('quantity', { valueAsNumber: true })}
      />
      <Textarea label={T.fields.note} rows={2} error={errors.note?.message} {...register('note')} />
    </FormModalFrame>
  )
}

export function DamageStockModal({
  initial,
  onSubmit,
  ...common
}: CommonProps & { initial: { productId?: string; warehouseId?: string }; onSubmit: (values: DamageFormValues) => void }) {
  const form = useForm<DamageFormValues>({
    resolver: zodResolver(damageFormSchema),
    defaultValues: {
      productId: initial.productId ?? '',
      warehouseId: initial.warehouseId ?? '',
      quantity: 0,
      cause: 'handling',
      note: '',
    },
  })
  const { register, handleSubmit, control, formState } = form
  const { errors } = formState
  const productId = useWatch({ control, name: 'productId' })
  const warehouseId = useWatch({ control, name: 'warehouseId' })
  const available = availableAt(common.levels, productId, warehouseId)

  return (
    <FormModalFrame
      formId="damage-stock-form"
      title={DM.title}
      description={DM.description}
      submitLabel={DM.submit}
      isSaving={common.isSaving}
      saveError={common.saveError}
      onClose={common.onClose}
      onSubmit={() => void handleSubmit(onSubmit)()}
    >
      <Select label={DM.fields.product} options={productChoices(common.products)} error={errors.productId?.message} {...register('productId')} />
      <Select label={DM.fields.warehouse} options={warehouseChoices(common.warehouses)} error={errors.warehouseId?.message} {...register('warehouseId')} />
      <Input
        label={DM.fields.quantity}
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        hint={DM.hint(available)}
        error={errors.quantity?.message}
        {...register('quantity', { valueAsNumber: true })}
      />
      <Select
        label={DM.fields.cause}
        options={DAMAGE_CAUSES.map((cause) => ({ value: cause, label: DM.causes[cause] }))}
        error={errors.cause?.message}
        {...register('cause')}
      />
      <Textarea label={DM.fields.note} rows={2} wrapperClassName={shared.span2} error={errors.note?.message} {...register('note')} />
    </FormModalFrame>
  )
}

export function WriteOffModal({
  productName,
  productId,
  warehouseId,
  damaged,
  onSubmit,
  isSaving,
  saveError,
  onClose,
}: {
  productName: string
  productId: string
  warehouseId: string
  damaged: number
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (values: { productId: string; warehouseId: string; quantity: number; note: string }) => void
}) {
  const form = useForm<WriteOffFormValues>({
    resolver: zodResolver(writeOffFormSchema),
    defaultValues: { quantity: 0, note: '' },
  })
  const { register, handleSubmit, formState } = form
  const { errors } = formState

  return (
    <FormModalFrame
      formId="write-off-form"
      title={W.title}
      description={`${productName}. ${W.description}`}
      submitLabel={W.submit}
      isSaving={isSaving}
      saveError={saveError}
      onClose={onClose}
      onSubmit={() => void handleSubmit((values) => onSubmit({ productId, warehouseId, ...values }))()}
    >
      <Input
        label={W.fields.quantity}
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        hint={W.hint(damaged)}
        error={errors.quantity?.message}
        {...register('quantity', { valueAsNumber: true })}
      />
      <Textarea label={W.fields.note} rows={2} error={errors.note?.message} {...register('note')} />
    </FormModalFrame>
  )
}
