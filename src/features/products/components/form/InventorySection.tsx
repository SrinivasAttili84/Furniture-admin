import { useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Input } from '@/components/ui/input/Input'
import { STRINGS } from '@/constants/strings'
import { FormSection } from '@/features/products/components/form/FormSections'
import type { ProductInput } from '@/features/products/types'
import { createEmptyVariant } from '@/features/products/utils/productMappers'
import styles from '@/features/products/components/form/FormSections.module.scss'

const P = STRINGS.products.form
const V = P.variants

export function InventorySection() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ProductInput>()
  const variants = useFieldArray({ control, name: 'variants', keyName: 'fieldId' })
  const variantRows = useWatch({ control, name: 'variants' })
  const variantTotal = (variantRows ?? []).reduce((total, row) => total + (Number.isFinite(row.stock) ? row.stock : 0), 0)
  const hasVariants = variants.fields.length > 0

  return (
    <FormSection id="inventory" title={P.sections.inventory} description={V.description}>
      <div className={styles.stockRow}>
        <Input
          label={P.fields.stockQuantity}
          type="number"
          inputMode="numeric"
          min="0"
          step="1"
          required
          hint={hasVariants ? `${P.hints.stockFromVariants} Total: ${variantTotal}` : undefined}
          error={errors.stockQuantity?.message}
          {...register('stockQuantity', { valueAsNumber: true })}
        />
      </div>

      {!hasVariants && <p className={styles.empty}>{V.empty}</p>}

      <div className={styles.variantList}>
        {variants.fields.map((field, index) => (
          <div key={field.fieldId} className={styles.variantCard}>
            <div className={styles.variantHeader}>
              <strong>{V.index(index + 1)}</strong>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<Trash2 size={14} aria-hidden="true" />}
                onClick={() => variants.remove(index)}
              >
                {V.remove}
              </Button>
            </div>
            <div className={styles.variantGrid}>
              <Input
                label={V.sku}
                required
                error={errors.variants?.[index]?.sku?.message}
                {...register(`variants.${index}.sku`)}
              />
              <Input
                label={V.size}
                error={errors.variants?.[index]?.size?.message}
                {...register(`variants.${index}.size`)}
              />
              <Input label={V.colour} {...register(`variants.${index}.colour`)} />
              <Input label={V.fabric} {...register(`variants.${index}.fabric`)} />
              <Input label={V.finish} {...register(`variants.${index}.finish`)} />
              <Input
                label={V.stock}
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                error={errors.variants?.[index]?.stock?.message}
                {...register(`variants.${index}.stock`, { valueAsNumber: true })}
              />
              <Input
                label={V.priceChange}
                type="number"
                inputMode="numeric"
                step="1"
                error={errors.variants?.[index]?.priceAdjustment?.message}
                {...register(`variants.${index}.priceAdjustment`, { valueAsNumber: true })}
              />
            </div>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        leftIcon={<Plus size={16} aria-hidden="true" />}
        onClick={() => variants.append(createEmptyVariant())}
      >
        {V.add}
      </Button>
    </FormSection>
  )
}
