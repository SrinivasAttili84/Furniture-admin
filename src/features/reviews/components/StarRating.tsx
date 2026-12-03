import { Star } from 'lucide-react'
import { STRINGS } from '@/constants/strings'
import styles from '@/features/reviews/components/ReviewsShared.module.scss'

interface StarRatingProps {
  rating: number
}

// Five stars, filled up to the rating. The label gives screen readers the value.
export function StarRating({ rating }: StarRatingProps) {
  return (
    <span className={styles.stars} role="img" aria-label={STRINGS.reviews.stars(rating)}>
      {[1, 2, 3, 4, 5].map((position) => (
        <Star key={position} size={14} aria-hidden="true" className={position <= rating ? styles.starOn : styles.starOff} />
      ))}
    </span>
  )
}
