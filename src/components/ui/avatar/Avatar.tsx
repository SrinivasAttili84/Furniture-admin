import { cn } from '@/lib/cn'
import styles from './Avatar.module.scss'

interface AvatarProps {
  name: string
  size?: 'sm' | 'md'
  className?: string
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export function Avatar({ name, size = 'md', className }: AvatarProps) {
  return (
    <span className={cn(styles.avatar, styles[size], className)} aria-hidden="true">
      {getInitials(name)}
    </span>
  )
}
