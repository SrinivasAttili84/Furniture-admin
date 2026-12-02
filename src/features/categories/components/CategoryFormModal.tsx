import { useRef, useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ImagePlus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Checkbox } from '@/components/ui/checkbox/Checkbox'
import { Input } from '@/components/ui/input/Input'
import { Modal } from '@/components/ui/modal/Modal'
import { Select } from '@/components/ui/select/Select'
import { Textarea } from '@/components/ui/textarea/Textarea'
import { STRINGS } from '@/constants/strings'
import { categoryFormSchema, type CategoryFormValues } from '@/features/categories/schemas/categoryFormSchema'
import type { Category, CategoryInput } from '@/features/categories/types'
import styles from './CategoryFormModal.module.scss'

const C = STRINGS.categories
const F = STRINGS.categories.form
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

interface CategoryFormModalProps {
  initial?: Category
  suggestedOrder: number
  parentOptions: { value: string; label: string }[]
  parentDisabled: boolean
  isSaving: boolean
  saveError: string | null
  onClose: () => void
  onSubmit: (input: CategoryInput) => void
}

export function CategoryFormModal({
  initial,
  suggestedOrder,
  parentOptions,
  parentDisabled,
  isSaving,
  saveError,
  onClose,
  onSubmit,
}: CategoryFormModalProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: initial?.name ?? '',
      description: initial?.description ?? '',
      imageUrl: initial?.imageUrl ?? '',
      parentId: initial?.parentId ?? '',
      displayOrder: initial?.displayOrder ?? suggestedOrder,
      isActive: initial?.isActive ?? true,
    },
    mode: 'onTouched',
  })
  const [imageMessage, setImageMessage] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement | null>(null)
  const imageUrl = watch('imageUrl')
  const name = watch('name')

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setImageMessage(F.image.notImage(file.name))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageMessage(F.image.tooLarge(file.name))
      return
    }
    setImageMessage(null)
    setValue('imageUrl', URL.createObjectURL(file), { shouldDirty: true })
  }

  const submit = handleSubmit((values) => {
    onSubmit({
      name: values.name.trim(),
      description: values.description.trim(),
      imageUrl: values.imageUrl || null,
      parentId: values.parentId || null,
      displayOrder: values.displayOrder,
      isActive: values.isActive,
    })
  })

  return (
    <Modal
      open
      onClose={onClose}
      title={initial ? F.editTitle : F.createTitle}
      description={F.createDescription}
      size="lg"
    >
      <form onSubmit={submit} noValidate className={styles.form}>
        <div className={styles.grid}>
          <Input label={F.fields.name} required error={errors.name?.message} {...register('name')} />
          <div>
            <Select
              label={F.fields.parent}
              options={[{ value: '', label: F.topLevel }, ...parentOptions]}
              disabled={parentDisabled}
              {...register('parentId')}
            />
            <p className={styles.hint}>{parentDisabled ? C.errors.parentHasChildren : F.hints.parent}</p>
          </div>
          <div className={styles.full}>
            <Textarea
              label={F.fields.description}
              rows={3}
              hint={F.hints.description}
              error={errors.description?.message}
              {...register('description')}
            />
          </div>
          <Input
            label={F.fields.displayOrder}
            type="number"
            inputMode="numeric"
            min="1"
            max="999"
            step="1"
            required
            hint={F.hints.displayOrder}
            error={errors.displayOrder?.message}
            {...register('displayOrder', { valueAsNumber: true })}
          />
          <div className={styles.checkCell}>
            <Checkbox label={F.fields.isActive} hint={F.hints.isActive} {...register('isActive')} />
          </div>
        </div>

        <div className={styles.imageRow}>
          <div className={styles.imageFrame}>
            {imageUrl ? (
              <img src={imageUrl} alt="" className={styles.imagePreview} />
            ) : (
              <ImagePlus size={22} aria-hidden="true" />
            )}
          </div>
          <div className={styles.imageActions}>
            <span className={styles.label}>{F.fields.image}</span>
            <span className={styles.hint}>{F.hints.image}</span>
            <div className={styles.buttonRow}>
              <input ref={fileInput} type="file" accept="image/*" hidden onChange={handleFile} aria-label={F.image.choose} />
              <Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
                {F.image.choose}
              </Button>
              {imageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 size={14} aria-hidden="true" />}
                  onClick={() => setValue('imageUrl', '', { shouldDirty: true })}
                >
                  {F.image.remove}
                </Button>
              )}
            </div>
            {imageMessage && (
              <span role="alert" className={styles.error}>
                {imageMessage}
              </span>
            )}
          </div>
        </div>

        <p className={styles.hint}>{F.hints.slug(slugPreview(name))}</p>

        {saveError && (
          <p role="alert" className={styles.error}>
            {saveError}
          </p>
        )}

        <div className={styles.footer}>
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

function slugPreview(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return slug || 'new-category'
}
