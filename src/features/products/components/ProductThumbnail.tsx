import { ImageOff, Images } from 'lucide-react'
import { STRINGS } from '@/constants/strings'
import styles from './ProductThumbnail.module.scss'

interface ProductThumbnailProps {
  src: string | null
  name: string
  imageCount: number
}

// Primary image with a gallery count when the product has more than one image.
export function ProductThumbnail({ src, name, imageCount }: ProductThumbnailProps) {
  return (
    <span className={styles.wrap}>
      <span className={styles.frame}>
        {src ? (
          <img src={src} alt={name} loading="lazy" className={styles.image} />
        ) : (
          <span className={styles.fallback} aria-label={STRINGS.products.noImage}>
            <ImageOff size={16} aria-hidden="true" />
          </span>
        )}
      </span>
      {imageCount > 1 && (
        <span className={styles.count} title={STRINGS.products.imageCount(imageCount)}>
          <Images size={11} aria-hidden="true" />
          <span className="sr-only">{STRINGS.products.imageCount(imageCount)}</span>
          {imageCount}
        </span>
      )}
    </span>
  )
}
