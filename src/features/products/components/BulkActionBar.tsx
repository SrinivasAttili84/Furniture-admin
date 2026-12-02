import { CircleSlash, Eye, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button/Button'
import { STRINGS } from '@/constants/strings'
import styles from './BulkActionBar.module.scss'

interface BulkActionBarProps {
  count: number
  busy: boolean
  onPublish: () => void
  onUnpublish: () => void
  onDelete: () => void
  onClear: () => void
}

export function BulkActionBar({ count, busy, onPublish, onUnpublish, onDelete, onClear }: BulkActionBarProps) {
  return (
    <div className={styles.bar} role="region" aria-label={STRINGS.products.selection.count(count)}>
      <span className={styles.count}>{STRINGS.products.selection.count(count)}</span>
      <div className={styles.actions}>
        <Button size="sm" variant="secondary" leftIcon={<Eye size={14} aria-hidden="true" />} onClick={onPublish} disabled={busy}>
          {STRINGS.products.selection.publish}
        </Button>
        <Button size="sm" variant="secondary" leftIcon={<CircleSlash size={14} aria-hidden="true" />} onClick={onUnpublish} disabled={busy}>
          {STRINGS.products.selection.unpublish}
        </Button>
        <Button size="sm" variant="danger" leftIcon={<Trash2 size={14} aria-hidden="true" />} onClick={onDelete} disabled={busy}>
          {STRINGS.products.selection.delete}
        </Button>
        <Button size="sm" variant="ghost" leftIcon={<X size={14} aria-hidden="true" />} onClick={onClear} disabled={busy}>
          {STRINGS.products.selection.clear}
        </Button>
      </div>
    </div>
  )
}
