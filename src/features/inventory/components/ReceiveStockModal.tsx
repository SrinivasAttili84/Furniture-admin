import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/input/Input'
import { STRINGS } from '@/constants/strings'
import { receiveFormSchema, type ReceiveFormValues } from '@/features/inventory/schemas/inventorySchemas'
import type { PurchaseOrder, ReceiveInput } from '@/features/inventory/types'
import { outstandingQuantity } from '@/features/inventory/utils/stock'
import { FormModalFrame } from './FormModalFrame'
import shared from './InventoryShared.module.scss'

const R = STRINGS.inventory.receive

interface ReceiveStockModalProps {
  order: PurchaseOrder
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: ReceiveInput) => void
}

export function ReceiveStockModal({ order, isSaving, saveError, onClose, onSubmit }: ReceiveStockModalProps) {
  const form = useForm<ReceiveFormValues>({
    resolver: zodResolver(receiveFormSchema),
    defaultValues: { lines: order.lines.map((line) => ({ productId: line.productId, quantity: 0 })) },
  })
  const { register, handleSubmit, formState } = form
  const { errors } = formState

  return (
    <FormModalFrame
      formId="receive-stock-form"
      title={`${R.title} · ${order.poNumber}`}
      description={R.description}
      submitLabel={R.submit}
      isSaving={isSaving}
      saveError={saveError}
      onClose={onClose}
      onSubmit={() => void handleSubmit((values) => onSubmit({ lines: values.lines.filter((line) => line.quantity > 0) }))()}
    >
      {order.lines.map((line, index) => (
        <div key={line.productId} className={shared.span2}>
          <Input
            label={`${line.productName} (${line.sku})`}
            hint={R.outstanding(outstandingQuantity(line))}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            error={errors.lines?.[index]?.quantity?.message}
            {...register(`lines.${index}.quantity`, { valueAsNumber: true })}
          />
        </div>
      ))}
    </FormModalFrame>
  )
}
