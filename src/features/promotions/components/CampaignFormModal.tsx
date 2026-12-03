import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button/Button'
import { Checkbox } from '@/components/ui/checkbox/Checkbox'
import { Input } from '@/components/ui/input/Input'
import { Modal } from '@/components/ui/modal/Modal'
import { Select } from '@/components/ui/select/Select'
import { Textarea } from '@/components/ui/textarea/Textarea'
import { STRINGS } from '@/constants/strings'
import { campaignFormSchema, type CampaignFormValues } from '@/features/promotions/schemas/promotionSchemas'
import { FESTIVAL_PRESETS, type Campaign, type CampaignInput } from '@/features/promotions/types'
import { toDateKey } from '@/features/promotions/utils/promotionMath'
import shared from '@/features/promotions/components/PromotionsShared.module.scss'

const F = STRINGS.promotions.campaignForm
const DAY_MS = 86_400_000

interface CampaignFormModalProps {
  initial?: Campaign
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: CampaignInput) => void
}

export function CampaignFormModal({ initial, isSaving, saveError, onClose, onSubmit }: CampaignFormModalProps) {
  const today = toDateKey(new Date())
  const inThirtyDays = toDateKey(new Date(Date.now() + 30 * DAY_MS))
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: {
      name: initial?.name ?? '',
      festival: initial?.festival ?? 'Diwali',
      description: initial?.description ?? '',
      startsOn: initial?.startsOn ?? today,
      endsOn: initial?.endsOn ?? inThirtyDays,
      isEnabled: initial?.isEnabled ?? true,
    },
    mode: 'onTouched',
  })

  const submit = handleSubmit((values) => {
    onSubmit({
      name: values.name.trim(),
      festival: values.festival,
      description: values.description.trim(),
      startsOn: values.startsOn,
      endsOn: values.endsOn,
      isEnabled: values.isEnabled,
    })
  })

  return (
    <Modal open onClose={onClose} title={initial ? F.editTitle : F.createTitle} description={F.createDescription} size="md">
      <form onSubmit={submit} noValidate>
        <div className={shared.formGrid}>
          <div className={shared.full}>
            <Input label={F.fields.name} required error={errors.name?.message} {...register('name')} />
          </div>
          <div>
            <Select
              label={F.fields.festival}
              options={FESTIVAL_PRESETS.map((festival) => ({ value: festival, label: festival }))}
              error={errors.festival?.message}
              {...register('festival')}
            />
            <p className={shared.muted}>{F.hints.festival}</p>
          </div>
          <div />
          <Input type="date" label={F.fields.startsOn} required error={errors.startsOn?.message} {...register('startsOn')} />
          <Input type="date" label={F.fields.endsOn} required error={errors.endsOn?.message} {...register('endsOn')} />
          <div className={shared.full}>
            <Textarea label={F.fields.description} rows={3} error={errors.description?.message} {...register('description')} />
          </div>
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
