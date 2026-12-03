import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button/Button'
import { Checkbox } from '@/components/ui/checkbox/Checkbox'
import { Input } from '@/components/ui/input/Input'
import { Modal } from '@/components/ui/modal/Modal'
import { Select } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import { PRODUCT_CATEGORIES, type ProductCategory, type ProductSummary } from '@/features/products/types'
import { couponFormSchema, type CouponFormValues } from '@/features/promotions/schemas/promotionSchemas'
import type { Campaign, Coupon, CouponInput } from '@/features/promotions/types'
import { toDateKey } from '@/features/promotions/utils/promotionMath'
import shared from '@/features/promotions/components/PromotionsShared.module.scss'

const P = STRINGS.promotions
const F = P.couponForm
const DAY_MS = 86_400_000

interface CouponFormModalProps {
  initial?: Coupon
  campaigns: Campaign[]
  products: ProductSummary[]
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: CouponInput) => void
}

export function CouponFormModal({ initial, campaigns, products, isSaving, saveError, onClose, onSubmit }: CouponFormModalProps) {
  const today = toDateKey(new Date())
  const inThirtyDays = toDateKey(new Date(Date.now() + 30 * DAY_MS))
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: {
      code: initial?.code ?? '',
      description: initial?.description ?? '',
      discountType: initial?.discountType ?? 'percentage',
      discountValue: initial?.discountValue ?? 10,
      minOrderValue: initial?.minOrderValue ?? 0,
      scope: initial?.scope ?? 'all',
      productIds: initial?.productIds ?? [],
      categories: initial?.categories ?? [],
      totalUsageLimit: initial?.totalUsageLimit != null ? String(initial.totalUsageLimit) : '',
      perCustomerLimit: initial?.perCustomerLimit != null ? String(initial.perCustomerLimit) : '',
      startsOn: initial?.startsOn ?? today,
      expiresOn: initial?.expiresOn ?? inThirtyDays,
      campaignId: initial?.campaignId ?? '',
      isEnabled: initial?.isEnabled ?? true,
    },
    mode: 'onTouched',
  })

  const scope = watch('scope')
  const selectedProducts = watch('productIds')
  const selectedCategories = watch('categories')

  const toggle = <T extends string>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((item) => item !== value) : [...list, value]

  const submit = handleSubmit((values) => {
    onSubmit({
      code: values.code.trim().toUpperCase(),
      description: values.description.trim(),
      discountType: values.discountType,
      discountValue: values.discountValue,
      minOrderValue: values.minOrderValue,
      scope: values.scope,
      productIds: values.scope === 'products' ? values.productIds : [],
      categories: values.scope === 'categories' ? (values.categories as ProductCategory[]) : [],
      totalUsageLimit: values.totalUsageLimit ? Number(values.totalUsageLimit) : null,
      perCustomerLimit: values.perCustomerLimit ? Number(values.perCustomerLimit) : null,
      startsOn: values.startsOn,
      expiresOn: values.expiresOn,
      campaignId: values.campaignId || null,
      isEnabled: values.isEnabled,
    })
  })

  return (
    <Modal open onClose={onClose} title={initial ? F.editTitle : F.createTitle} description={F.createDescription} size="lg">
      <form onSubmit={submit} noValidate>
        <div className={shared.formGrid}>
          <Input label={F.fields.code} required hint={F.hints.code} error={errors.code?.message} {...register('code')} />
          <Select
            label={F.fields.discountType}
            options={[
              { value: 'percentage', label: P.types.percentage },
              { value: 'fixed', label: P.types.fixed },
            ]}
            {...register('discountType')}
          />
          <Input
            label={F.fields.discountValue}
            type="number"
            inputMode="decimal"
            step="0.01"
            required
            hint={F.hints.discountValue}
            error={errors.discountValue?.message}
            {...register('discountValue', { valueAsNumber: true })}
          />
          <Input
            label={F.fields.minOrderValue}
            type="number"
            inputMode="decimal"
            step="0.01"
            hint={F.hints.minOrderValue}
            error={errors.minOrderValue?.message}
            {...register('minOrderValue', { valueAsNumber: true })}
          />
          <Input label={F.fields.description} error={errors.description?.message} {...register('description')} />
          <Select
            label={F.fields.campaign}
            options={[{ value: '', label: F.noCampaign }, ...campaigns.map((campaign) => ({ value: campaign.id, label: campaign.name }))]}
            {...register('campaignId')}
          />

          <div className={shared.full}>
            <Select
              label={F.fields.scope}
              options={[
                { value: 'all', label: P.scope.all },
                { value: 'products', label: P.scope.products },
                { value: 'categories', label: P.scope.categories },
              ]}
              {...register('scope')}
            />
          </div>

          {scope === 'products' && (
            <div className={shared.full}>
              <span className={shared.sectionLabel}>{F.fields.products}</span>
              <div className={shared.checkList}>
                {products.map((product) => (
                  <Checkbox
                    key={product.id}
                    label={`${product.name} · ${product.sku}`}
                    checked={selectedProducts.includes(product.id)}
                    onChange={() => setValue('productIds', toggle(selectedProducts, product.id), { shouldValidate: true })}
                  />
                ))}
              </div>
              <span className={shared.muted}>{F.hints.products}</span>
              {errors.productIds?.message && <p role="alert" className={shared.formError}>{errors.productIds.message}</p>}
            </div>
          )}

          {scope === 'categories' && (
            <div className={shared.full}>
              <span className={shared.sectionLabel}>{F.fields.categories}</span>
              <div className={shared.checkList}>
                {PRODUCT_CATEGORIES.map((category) => (
                  <Checkbox
                    key={category}
                    label={category}
                    checked={selectedCategories.includes(category)}
                    onChange={() => setValue('categories', toggle(selectedCategories, category), { shouldValidate: true })}
                  />
                ))}
              </div>
              <span className={shared.muted}>{F.hints.categories}</span>
              {errors.categories?.message && <p role="alert" className={shared.formError}>{errors.categories.message}</p>}
            </div>
          )}

          <Input
            label={F.fields.totalUsageLimit}
            inputMode="numeric"
            hint={F.hints.totalUsageLimit}
            error={errors.totalUsageLimit?.message}
            {...register('totalUsageLimit')}
          />
          <Input
            label={F.fields.perCustomerLimit}
            inputMode="numeric"
            hint={F.hints.perCustomerLimit}
            error={errors.perCustomerLimit?.message}
            {...register('perCustomerLimit')}
          />
          <Input type="date" label={F.fields.startsOn} required error={errors.startsOn?.message} {...register('startsOn')} />
          <Input type="date" label={F.fields.expiresOn} required error={errors.expiresOn?.message} {...register('expiresOn')} />

          <div className={shared.full}>
            <Checkbox label={F.fields.isEnabled} hint={F.hints.isEnabled} {...register('isEnabled')} />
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
