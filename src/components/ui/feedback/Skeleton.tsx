import { cn } from '@/lib/cn'
import styles from './Feedback.module.scss'

interface SkeletonProps {
  width?: string | number
  height?: string | number
  className?: string
}

export function Skeleton({ width = '100%', height = 14, className }: SkeletonProps) {
  return <span aria-hidden="true" className={cn(styles.skeleton, className)} style={{ width, height }} />
}
