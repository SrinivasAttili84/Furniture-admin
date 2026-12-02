import { useRef, useState, type ChangeEvent } from 'react'
import { useFieldArray, useFormContext } from 'react-hook-form'
import { ImagePlus, Plus, Star, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { Input } from '@/components/ui/input/Input'
import { STRINGS } from '@/constants/strings'
import { MAX_IMAGE_BYTES, MAX_IMAGES } from '@/features/products/constants'
import type { ProductInput } from '@/features/products/types'
import { createLocalId } from '@/features/products/utils/productMappers'
import { FormSection } from '@/features/products/components/form/FormSections'
import styles from '@/features/products/components/form/FormSections.module.scss'

const P = STRINGS.products.form
const M = P.media

export function MediaSection() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ProductInput>()
  const images = useFieldArray({ control, name: 'images', keyName: 'fieldId' })
  const videos = useFieldArray({ control, name: 'videos', keyName: 'fieldId' })
  const [mediaMessage, setMediaMessage] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement | null>(null)

  // Images are kept as object URLs for the session. A real upload endpoint replaces this later.
  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    const messages: string[] = []
    let count = images.fields.length
    for (const file of files) {
      if (count >= MAX_IMAGES) {
        messages.push(M.imageLimit)
        break
      }
      if (!file.type.startsWith('image/')) {
        messages.push(M.notImage(file.name))
        continue
      }
      if (file.size > MAX_IMAGE_BYTES) {
        messages.push(M.fileTooLarge(file.name))
        continue
      }
      images.append({ id: createLocalId('img'), url: URL.createObjectURL(file), name: file.name })
      count += 1
    }
    setMediaMessage(messages.length > 0 ? messages.join(' ') : null)
  }

  return (
    <FormSection id="media" title={P.sections.media}>
      <div className={styles.mediaIntro}>
        <strong>{M.images}</strong> · {M.imagesHint}
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
        aria-label={M.addImages}
      />
      <div className={styles.toolbarRow}>
        <Button
          type="button"
          variant="outline"
          leftIcon={<ImagePlus size={16} aria-hidden="true" />}
          onClick={() => fileInput.current?.click()}
          disabled={images.fields.length >= MAX_IMAGES}
        >
          {M.addImages}
        </Button>
      </div>
      {mediaMessage && (
        <p role="alert" className={styles.error}>
          {mediaMessage}
        </p>
      )}
      {errors.images?.message && (
        <p role="alert" className={styles.error}>
          {errors.images.message}
        </p>
      )}
      {images.fields.length > 0 && (
        <ul className={styles.imageGrid}>
          {images.fields.map((field, index) => (
            <li key={field.fieldId} className={styles.imageCard}>
              <img src={field.url} alt={field.name} className={styles.imagePreview} />
              <div className={styles.imageMeta}>
                {index === 0 ? (
                  <span className={styles.primaryTag}>{M.primary}</span>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    leftIcon={<Star size={13} aria-hidden="true" />}
                    onClick={() => images.move(index, 0)}
                  >
                    {M.makePrimary}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`${M.remove}: ${field.name}`}
                  onClick={() => images.remove(index)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.videoHeader}>
        <strong>{M.videos}</strong>
        <p className={styles.help}>
          {M.videosHint}
        </p>
      </div>
      {videos.fields.length > 0 && (
        <ul className={styles.videoList}>
          {videos.fields.map((field, index) => (
            <li key={field.fieldId} className={styles.videoRow}>
              <Input label={M.videoTitle} error={errors.videos?.[index]?.title?.message} {...register(`videos.${index}.title`)} />
              <Input
                label={M.videoUrl}
                type="url"
                error={errors.videos?.[index]?.url?.message}
                {...register(`videos.${index}.url`)}
              />
              <Button
                type="button"
                variant="ghost"
                aria-label={`${M.remove}: video ${index + 1}`}
                onClick={() => videos.remove(index)}
              >
                <Trash2 size={15} aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.toolbarRow}>
        <Button
          type="button"
          variant="outline"
          leftIcon={<Plus size={16} aria-hidden="true" />}
          onClick={() => videos.append({ id: createLocalId('vid'), url: '', title: '' })}
        >
          {M.addVideo}
        </Button>
      </div>
    </FormSection>
  )
}
