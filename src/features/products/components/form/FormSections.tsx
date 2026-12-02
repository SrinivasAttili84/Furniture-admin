import type { ReactNode } from 'react'
import { useFormContext } from 'react-hook-form'
import { Card } from '@/components/ui/card/Card'
import { Checkbox } from '@/components/ui/checkbox/Checkbox'
import { Input } from '@/components/ui/input/Input'
import { Select } from '@/components/ui/select/Select'
import { Textarea } from '@/components/ui/textarea/Textarea'
import { STRINGS } from '@/constants/strings'
import { MAX_WARRANTY_MONTHS, SUBCATEGORIES } from '@/features/products/constants'
import { GST_RATES, PRODUCT_CATEGORIES, type ProductInput } from '@/features/products/types'
import { discountPercent, priceWithGst } from '@/features/products/utils/productMappers'
import { formatCurrencyINR } from '@/lib/formatters'
import styles from './FormSections.module.scss'

const P = STRINGS.products.form
const F = P.fields
const H = P.hints

const CATEGORY_OPTIONS = PRODUCT_CATEGORIES.map((category) => ({ value: category, label: category }))
const GST_OPTIONS = GST_RATES.map((rate) => ({ value: String(rate), label: P.gst(rate) }))

interface FormSectionProps {
  id: string
  title: string
  description?: string
  children: ReactNode
}

// Each section is an anchor target for the side navigation and a card on the page.
export function FormSection({ id, title, description, children }: FormSectionProps) {
  return (
    <section id={id} className={styles.section}>
      <Card title={title} description={description}>
        {children}
      </Card>
    </section>
  )
}

export function BasicSection() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ProductInput>()
  const category = watch('category')
  const subcategoryOptions = SUBCATEGORIES[category].map((value) => ({ value, label: value }))

  return (
    <FormSection id="basic" title={P.sections.basic}>
      <div className={styles.grid}>
        <Input label={F.name} required error={errors.name?.message} {...register('name')} />
        <Input label={F.sku} required hint={H.sku} error={errors.sku?.message} {...register('sku')} />
        <Select
          label={F.category}
          required
          options={CATEGORY_OPTIONS}
          error={errors.category?.message}
          {...register('category', { onChange: () => setValue('subcategory', '') })}
        />
        <Select
          label={F.subcategory}
          required
          options={subcategoryOptions}
          placeholder={P.placeholders.subcategory}
          error={errors.subcategory?.message}
          {...register('subcategory')}
        />
        <div className={styles.full}>
          <Textarea
            label={F.description}
            required
            rows={5}
            hint={H.description}
            error={errors.description?.message}
            {...register('description')}
          />
        </div>
      </div>
    </FormSection>
  )
}

export function DetailsSection() {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProductInput>()

  return (
    <FormSection id="details" title={P.sections.details}>
      <div className={styles.grid}>
        <Input label={F.brand} required error={errors.brand?.message} {...register('brand')} />
        <Input label={F.material} required hint={H.material} error={errors.material?.message} {...register('material')} />
        <Input label={F.colour} error={errors.colour?.message} {...register('colour')} />
        <Input label={F.finish} error={errors.finish?.message} {...register('finish')} />
      </div>
    </FormSection>
  )
}

export function SpecsSection() {
  const {
    register,
    formState: { errors },
  } = useFormContext<ProductInput>()

  const numeric = { valueAsNumber: true } as const

  return (
    <FormSection id="specs" title={P.sections.specs} description={H.dimensions}>
      <div className={styles.grid3}>
        <Input
          label={F.lengthCm}
          type="number"
          inputMode="decimal"
          min="0"
          step="0.1"
          required
          error={errors.dimensions?.lengthCm?.message}
          {...register('dimensions.lengthCm', numeric)}
        />
        <Input
          label={F.widthCm}
          type="number"
          inputMode="decimal"
          min="0"
          step="0.1"
          required
          error={errors.dimensions?.widthCm?.message}
          {...register('dimensions.widthCm', numeric)}
        />
        <Input
          label={F.heightCm}
          type="number"
          inputMode="decimal"
          min="0"
          step="0.1"
          required
          error={errors.dimensions?.heightCm?.message}
          {...register('dimensions.heightCm', numeric)}
        />
        <Input
          label={F.weightKg}
          type="number"
          inputMode="decimal"
          min="0"
          step="0.1"
          required
          error={errors.weightKg?.message}
          {...register('weightKg', numeric)}
        />
        <Input
          label={F.warrantyMonths}
          type="number"
          inputMode="numeric"
          min="0"
          max={MAX_WARRANTY_MONTHS}
          step="1"
          hint={H.warranty}
          error={errors.warrantyMonths?.message}
          {...register('warrantyMonths', numeric)}
        />
      </div>
      <div className={styles.help}>
        <Textarea
          label={F.assembly}
          rows={4}
          hint={H.assembly}
          error={errors.assemblyInstructions?.message}
          {...register('assemblyInstructions')}
        />
      </div>
    </FormSection>
  )
}

export function PricingSection() {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<ProductInput>()
  const originalPrice = watch('originalPrice')
  const sellingPrice = watch('sellingPrice')
  const gstRate = watch('gstRate')

  const discount = discountPercent(originalPrice, sellingPrice)
  const gstInclusive = Number.isFinite(sellingPrice) ? formatCurrencyINR(priceWithGst(sellingPrice, gstRate)) : '—'

  return (
    <FormSection id="pricing" title={P.sections.pricing}>
      <div className={styles.grid3}>
        <Input
          label={F.originalPrice}
          type="number"
          inputMode="decimal"
          min="0"
          step="1"
          required
          error={errors.originalPrice?.message}
          {...register('originalPrice', { valueAsNumber: true })}
        />
        <Input
          label={F.sellingPrice}
          type="number"
          inputMode="decimal"
          min="0"
          step="1"
          required
          hint={discount > 0 ? H.discount(discount) : undefined}
          error={errors.sellingPrice?.message}
          {...register('sellingPrice', { valueAsNumber: true })}
        />
        <Select
          label={F.gstRate}
          required
          options={GST_OPTIONS}
          error={errors.gstRate?.message}
          {...register('gstRate', { valueAsNumber: true })}
        />
      </div>
      <p className={styles.help}>{H.gstInclusive(gstInclusive)}</p>
    </FormSection>
  )
}

export function SeoSection() {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<ProductInput>()
  const seoTitle = watch('seoTitle') ?? ''
  const seoDescription = watch('seoDescription') ?? ''

  return (
    <FormSection id="seo" title={P.sections.seo}>
      <div className={styles.grid}>
        <Input
          label={F.seoTitle}
          hint={`${H.seoTitle} ${seoTitle.length}/60`}
          error={errors.seoTitle?.message}
          {...register('seoTitle')}
        />
        <div className={styles.full}>
          <Textarea
            label={F.seoDescription}
            rows={3}
            hint={`${H.seoDescription} ${seoDescription.length}/160`}
            error={errors.seoDescription?.message}
            {...register('seoDescription')}
          />
        </div>
      </div>
    </FormSection>
  )
}

export function StatusSection() {
  const { register } = useFormContext<ProductInput>()

  return (
    <FormSection id="status" title={P.sections.status}>
      <div className={styles.checks}>
        <Checkbox label={F.isActive} hint={H.isActive} {...register('isActive')} />
        <Checkbox label={F.isFeatured} hint={H.isFeatured} {...register('isFeatured')} />
      </div>
    </FormSection>
  )
}
