import type { DragEvent } from 'react'
import { ArrowDown, ArrowUp, CornerDownRight, FolderOpen, GripVertical, Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge/Badge'
import { Button } from '@/components/ui/button/Button'
import { EmptyState } from '@/components/ui/feedback/EmptyState'
import { ErrorState } from '@/components/ui/feedback/ErrorState'
import { Skeleton } from '@/components/ui/feedback/Skeleton'
import { STRINGS } from '@/constants/strings'
import type { Category } from '@/features/categories/types'
import type { CategoryRow } from '@/features/categories/utils/categoryTree'
import { cn } from '@/lib/cn'
import styles from './CategoryTable.module.scss'

const C = STRINGS.categories

interface CategoryTableProps {
  rows: CategoryRow[]
  isLoading: boolean
  errorMessage: string | null
  onRetry: () => void
  filtersActive: boolean
  reorderEnabled: boolean
  edgeFlags: (id: string) => { first: boolean; last: boolean }
  onMove: (id: string, direction: 'up' | 'down') => void
  onEdit: (category: Category) => void
  onDelete: (category: Category) => void
  draggedId: string | null
  dnd: {
    start: (id: string) => void
    end: () => void
    canDropOn: (id: string) => boolean
    drop: (id: string) => void
  }
  busy: boolean
}

export function CategoryTable(props: CategoryTableProps) {
  const { rows, isLoading, errorMessage, onRetry, busy, dnd, edgeFlags, reorderEnabled } = props

  if (errorMessage && rows.length === 0) {
    return <ErrorState title={C.errors.load} description={errorMessage} onRetry={onRetry} />
  }

  return (
    <div aria-busy={isLoading || undefined}>
      <div className={styles.scroller}>
        <table className={styles.table}>
          <caption className="sr-only">{C.title}</caption>
          <thead>
            <tr>
              <th scope="col">{C.columns.order}</th>
              <th scope="col">{C.columns.image}</th>
              <th scope="col">{C.columns.name}</th>
              <th scope="col">{C.columns.parent}</th>
              <th scope="col">{C.columns.description}</th>
              <th scope="col">{C.columns.products}</th>
              <th scope="col">{C.columns.status}</th>
              <th scope="col" className={styles.actionsCell}>
                {C.columns.actions}
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              Array.from({ length: 5 }, (_, index) => (
                <tr key={index}>
                  <td colSpan={8}>
                    <Skeleton height={40} />
                  </td>
                </tr>
              ))}
            {!isLoading &&
              rows.map(({ category, parent, isChild }) => {
                const edges = edgeFlags(category.id)
                const isDropTarget = props.draggedId !== null && props.draggedId !== category.id && dnd.canDropOn(category.id)
                return (
                  <tr
                    key={category.id}
                    className={cn(
                      styles.row,
                      reorderEnabled && styles.draggable,
                      props.draggedId === category.id && styles.dragging,
                      isDropTarget && styles.dropTarget,
                    )}
                    draggable={reorderEnabled && !busy}
                    onDragStart={(event: DragEvent<HTMLTableRowElement>) => {
                      event.dataTransfer.effectAllowed = 'move'
                      event.dataTransfer.setData('text/plain', category.id)
                      dnd.start(category.id)
                    }}
                    onDragOver={(event: DragEvent<HTMLTableRowElement>) => {
                      if (dnd.canDropOn(category.id)) {
                        event.preventDefault()
                        event.dataTransfer.dropEffect = 'move'
                      }
                    }}
                    onDrop={(event: DragEvent<HTMLTableRowElement>) => {
                      event.preventDefault()
                      dnd.drop(category.id)
                    }}
                    onDragEnd={dnd.end}
                  >
                    <td>
                      <div className={styles.orderCell}>
                        {reorderEnabled && (
                          <span className={styles.handle} aria-label={C.dragHandle(category.name)} title={C.dragHandle(category.name)}>
                            <GripVertical size={16} aria-hidden="true" />
                          </span>
                        )}
                        <span>{category.displayOrder}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={C.moveUp(category.name)}
                          disabled={!reorderEnabled || busy || edges.first}
                          onClick={() => props.onMove(category.id, 'up')}
                        >
                          <ArrowUp size={14} aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={C.moveDown(category.name)}
                          disabled={!reorderEnabled || busy || edges.last}
                          onClick={() => props.onMove(category.id, 'down')}
                        >
                          <ArrowDown size={14} aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                    <td>
                      <span className={styles.thumb}>
                        {category.imageUrl ? (
                          <img src={category.imageUrl} alt="" loading="lazy" className={styles.thumbImage} />
                        ) : (
                          <FolderOpen size={18} aria-hidden="true" />
                        )}
                      </span>
                    </td>
                    <td>
                      {isChild ? (
                        <span className={styles.nameChild}>
                          <CornerDownRight size={14} aria-hidden="true" className={styles.childIcon} />
                          {category.name}
                        </span>
                      ) : (
                        <span className={styles.nameParent}>{category.name}</span>
                      )}
                    </td>
                    <td className={styles.muted}>{parent ? parent.name : C.topLevel}</td>
                    <td>
                      <span className={styles.description}>{category.description || C.noDescription}</span>
                    </td>
                    <td className={cn(styles.num, styles.muted)}>{C.productCount(category.productCount)}</td>
                    <td>
                      <Badge tone={category.isActive ? 'success' : 'neutral'} dot>
                        {category.isActive ? C.status.active : C.status.inactive}
                      </Badge>
                    </td>
                    <td className={styles.actionsCell}>
                      <div className={styles.actions}>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={C.edit(category.name)}
                          onClick={() => props.onEdit(category)}
                          disabled={busy}
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={C.remove(category.name)}
                          onClick={() => props.onDelete(category)}
                          disabled={busy}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
          </tbody>
        </table>
      </div>
      {!isLoading && rows.length === 0 && (
        <EmptyState
          title={props.filtersActive ? C.empty.filteredTitle : C.empty.allTitle}
          description={props.filtersActive ? C.empty.filteredDescription : C.empty.allDescription}
        />
      )}
    </div>
  )
}
