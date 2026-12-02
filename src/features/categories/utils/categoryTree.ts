import type { Category } from '@/features/categories/types'

export interface CategoryRow {
  category: Category
  parent: Category | null
  isChild: boolean
}

export const sortByOrder = (a: Category, b: Category): number =>
  a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)

export function getSiblings(categories: Category[], parentId: string | null): Category[] {
  return categories.filter((item) => item.parentId === parentId).sort(sortByOrder)
}

// Parents in display order, each followed by its children in display order.
export function buildTreeRows(categories: Category[]): CategoryRow[] {
  const byId = new Map(categories.map((item) => [item.id, item]))
  const rows: CategoryRow[] = []
  for (const root of getSiblings(categories, null)) {
    rows.push({ category: root, parent: null, isChild: false })
    for (const child of getSiblings(categories, root.id)) {
      rows.push({ category: child, parent: byId.get(root.id) ?? null, isChild: true })
    }
  }
  return rows
}

export function hasChildren(categories: Category[], id: string): boolean {
  return categories.some((item) => item.parentId === id)
}

// Returns the sibling order after moving one item up or down, or null when it cannot move.
export function moveSibling(
  categories: Category[],
  id: string,
  direction: 'up' | 'down',
): { parentId: string | null; orderedIds: string[] } | null {
  const target = categories.find((item) => item.id === id)
  if (!target) return null
  const siblings = getSiblings(categories, target.parentId)
  const index = siblings.findIndex((item) => item.id === id)
  const swapWith = direction === 'up' ? index - 1 : index + 1
  if (swapWith < 0 || swapWith >= siblings.length) return null
  const ordered = siblings.map((item) => item.id)
  ;[ordered[index], ordered[swapWith]] = [ordered[swapWith], ordered[index]]
  return { parentId: target.parentId, orderedIds: ordered }
}

// Order after dropping the dragged item onto another sibling.
export function reorderOnDrop(
  categories: Category[],
  draggedId: string,
  targetId: string,
): { parentId: string | null; orderedIds: string[] } | null {
  const dragged = categories.find((item) => item.id === draggedId)
  const target = categories.find((item) => item.id === targetId)
  if (!dragged || !target || dragged.parentId !== target.parentId || draggedId === targetId) return null
  const ids = getSiblings(categories, target.parentId)
    .map((item) => item.id)
    .filter((value) => value !== draggedId)
  const targetIndex = ids.indexOf(targetId)
  ids.splice(targetIndex, 0, draggedId)
  return { parentId: target.parentId, orderedIds: ids }
}
