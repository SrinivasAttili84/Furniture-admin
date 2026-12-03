import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { ZodType } from 'zod'
import { Button } from '@/components/ui/button/Button'
import { Modal } from '@/components/ui/modal/Modal'
import { Textarea } from '@/components/ui/textarea/Textarea'
import { STRINGS } from '@/constants/strings'
import styles from '@/features/reviews/components/ReviewsShared.module.scss'
import type { TextFormValues } from '@/features/reviews/schemas/reviewSchemas'

const RV = STRINGS.reviews.modal

interface TextActionModalProps {
  title: string
  description?: string
  label: string
  hint: string
  submitLabel: string
  schema: ZodType<TextFormValues>
  isSaving: boolean
  error: string | null
  onClose: () => void
  onSubmit: (text: string) => void
}

// Mounted only while open, so each opening starts with an empty form.
export function TextActionModal({ title, description, label, hint, submitLabel, schema, isSaving, error, onClose, onSubmit }: TextActionModalProps) {
  const form = useForm<TextFormValues>({ resolver: zodResolver(schema), defaultValues: { text: '' } })
  const { register, handleSubmit, formState } = form
  const fieldError = formState.errors.text?.message

  return (
    <Modal open onClose={onClose} title={title} description={description} size="sm">
      <form noValidate onSubmit={handleSubmit((values) => onSubmit(values.text))}>
        <div className={styles.formGrid}>
          <Textarea label={label} hint={hint} error={fieldError} rows={4} disabled={isSaving} {...register('text')} />
        </div>
        {error && (
          <p role="alert" className={styles.formError}>
            {error}
          </p>
        )}
        <div className={styles.footer}>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            {RV.cancel}
          </Button>
          <Button type="submit" loading={isSaving}>
            {isSaving ? RV.saving : submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
