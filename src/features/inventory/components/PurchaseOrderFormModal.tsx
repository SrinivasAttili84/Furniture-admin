import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button/Button'
import { Input } from '@/components/ui/input/Input'
import { Select } from '@/components/ui/select/Select'
import { Textarea } from '@/components/ui/textarea/Textarea'
import { STRINGS } from '@/constants/strings'
import { purchaseOrderFormSchema, type PurchaseOrderFormValues } from '@/features/inventory/schemas/inventorySchemas'
import type { ProductOption, PurchaseOrderInput, Supplier, Warehouse } from '@/features/inventory/types'
import { formatCurrencyINR } from '@/lib/formatters'
import { FormModalFrame } from './FormModalFrame'
import shared from './InventoryShared.module.scss'
import styles from './PurchaseOrderFormModal.module.scss'

const P = STRINGS.inventory.poForm

interface PurchaseOrderFormModalProps {
  suppliers: Supplier[]
  warehouses: Warehouse[]
  products: ProductOption[]
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: PurchaseOrderInput) => void
}

const emptyLine = { productId: '', quantityOrdered: 1, unitCost: 0 }

export function PurchaseOrderFormModal({ suppliers, warehouses, products, isSaving, saveError, onClose, onSubmit }: PurchaseOrderFormModalProps) {
  const form = useForm<PurchaseOrderFormValues>({
    resolver: zodResolver(purchaseOrderFormSchema),
    defaultValues: { supplierId: '', warehouseId: '', expectedDate: '', notes: '', lines: [emptyLine] },
  })
  const { register, handleSubmit, control, formState } = form
  const { errors } = formState
  const { fields, append, remove } = useFieldArray({ control, name: 'lines', keyName: 'fieldId' })
  const watchedLines = useWatch({ control, name: 'lines' })
  const total = (watchedLines ?? []).reduce((sum, line) => sum + (Number(line.quantityOrdered) || 0) * (Number(line.unitCost) || 0), 0)

  const supplierChoices = [{ value: '', label: STRINGS.inventory.choose }, ...suppliers.filter((item) => item.isActive).map((item) => ({ value: item.id, label: item.name }))]
  const warehouseChoices = [{ value: '', label: STRINGS.inventory.choose }, ...warehouses.filter((item) => item.isActive).map((item) => ({ value: item.id, label: item.name }))]
  const productChoices = [{ value: '', label: STRINGS.inventory.choose }, ...products.map((item) => ({ value: item.id, label: `${item.name} (${item.sku})` }))]

  const submit = (values: PurchaseOrderFormValues) =>
    onSubmit({
      supplierId: values.supplierId,
      warehouseId: values.warehouseId,
      expectedDate: values.expectedDate || null,
      notes: values.notes,
      lines: values.lines,
    })

  return (
    <FormModalFrame
      formId="purchase-order-form"
      title={P.title}
      description={P.description}
      submitLabel={P.save}
      isSaving={isSaving}
      saveError={saveError}
      onClose={onClose}
      onSubmit={() => void handleSubmit(submit)()}
    >
      <Select label={P.fields.supplier} options={supplierChoices} error={errors.supplierId?.message} {...register('supplierId')} />
      <Select label={P.fields.warehouse} options={warehouseChoices} error={errors.warehouseId?.message} {...register('warehouseId')} />
      <Input label={P.fields.expectedDate} type="date" error={errors.expectedDate?.message} {...register('expectedDate')} />
      <Textarea label={P.fields.notes} rows={2} error={errors.notes?.message} {...register('notes')} />

      <div className={shared.span2}>
        <h3 className={shared.sectionTitle}>{P.title}</h3>
        <div className={styles.lines}>
          {fields.map((field, index) => (
            <div key={field.fieldId} className={shared.lineCard}>
              <Select
                label={`${P.fields.product} · ${P.lineTitle(index + 1)}`}
                options={productChoices}
                error={errors.lines?.[index]?.productId?.message}
                {...register(`lines.${index}.productId`)}
              />
              <Input
                label={P.fields.quantity}
                type="number"
                inputMode="numeric"
                min={1}
                error={errors.lines?.[index]?.quantityOrdered?.message}
                {...register(`lines.${index}.quantityOrdered`, { valueAsNumber: true })}
              />
              <Input
                label={P.fields.unitCost}
                type="number"
                inputMode="decimal"
                step="0.01"
                min={0}
                error={errors.lines?.[index]?.unitCost?.message}
                {...register(`lines.${index}.unitCost`, { valueAsNumber: true })}
              />
              <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)} disabled={fields.length === 1} aria-label={P.removeLine}>
                {P.removeLine}
              </Button>
            </div>
          ))}
        </div>
        {errors.lines?.root?.message && <p role="alert">{errors.lines.root.message}</p>}
        <div className={styles.lineActions}>
          <Button type="button" variant="outline" size="sm" onClick={() => append(emptyLine)}>
            {P.addLine}
          </Button>
          <span className={shared.numeric}>{P.total(formatCurrencyINR(total))}</span>
        </div>
      </div>
    </FormModalFrame>
  )
}
