import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { STRINGS } from '@/constants/strings'
import { queryKeys } from '@/constants/queryKeys'
import { categoryService } from '@/features/categories/services'
import type { Category, CategoryInput } from '@/features/categories/types'
import {
  buildTreeRows,
  getSiblings,
  hasChildren,
  moveSibling,
  reorderOnDrop,
  type CategoryRow,
} from '@/features/categories/utils/categoryTree'
import { normalizeApiError } from '@/services/http/errors'

export type LevelFilter = 'all' | 'parent' | 'child'
export type StatusFilter = 'all' | 'active' | 'inactive'
export type CategoryEditor = { mode: 'create' } | { mode: 'edit'; category: Category }

export function useCategoriesViewModel() {
  const queryClient = useQueryClient()
  const list = useQuery({ queryKey: queryKeys.categories.list(), queryFn: () => categoryService.list() })
  const categories = useMemo(() => list.data ?? [], [list.data])

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [level, setLevel] = useState<LevelFilter>('all')
  const [notice, setNotice] = useState<string | null>(null)
  const [editor, setEditor] = useState<CategoryEditor | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null)
  const [draggedId, setDraggedId] = useState<string | null>(null)

  const filtersActive = search.trim() !== '' || status !== 'all' || level !== 'all'
  const reorderEnabled = !filtersActive

  const visibleRows: CategoryRow[] = useMemo(() => {
    const term = search.trim().toLowerCase()
    return buildTreeRows(categories).filter((row) => {
      const item = row.category
      if (status === 'active' && !item.isActive) return false
      if (status === 'inactive' && item.isActive) return false
      if (level === 'parent' && row.isChild) return false
      if (level === 'child' && !row.isChild) return false
      if (!term) return true
      return `${item.name} ${item.description}`.toLowerCase().includes(term)
    })
  }, [categories, search, status, level])

  const invalidate = () => queryClient.invalidateQueries({ queryKey: queryKeys.categories.all })

  const saveMutation = useMutation({
    mutationFn: ({ id, input }: { id: string | null; input: CategoryInput }) =>
      id ? categoryService.update(id, input) : categoryService.create(input),
    onSuccess: (_result, variables) => {
      setNotice(variables.id ? STRINGS.categories.updated : STRINGS.categories.created)
      setEditor(null)
      void invalidate()
    },
  })

  const removeMutation = useMutation({
    mutationFn: (id: string) => categoryService.remove(id),
    onSuccess: () => {
      setNotice(STRINGS.categories.deleted)
      setPendingDelete(null)
      void invalidate()
    },
  })

  const reorderMutation = useMutation({
    mutationFn: ({ parentId, orderedIds }: { parentId: string | null; orderedIds: string[] }) =>
      categoryService.reorder(parentId, orderedIds),
    onSuccess: () => {
      setNotice(STRINGS.categories.reordered)
      void invalidate()
    },
  })

  const failedAction = [removeMutation.error, reorderMutation.error].find((error) => error != null)
  const saveError = saveMutation.error ? normalizeApiError(saveMutation.error).message : null

  const reorder = (result: { parentId: string | null; orderedIds: string[] } | null) => {
    if (result) reorderMutation.mutate(result)
  }

  return {
    categories,
    rows: visibleRows,
    isLoading: list.isPending,
    loadErrorMessage: list.error ? normalizeApiError(list.error).message : null,
    retryList: () => void list.refetch(),

    search,
    setSearch,
    status,
    setStatus,
    level,
    setLevel,
    filtersActive,
    clearFilters: () => {
      setSearch('')
      setStatus('all')
      setLevel('all')
    },

    notice,
    dismissNotice: () => setNotice(null),
    actionErrorMessage: failedAction ? normalizeApiError(failedAction).message : null,
    isBusy: saveMutation.isPending || removeMutation.isPending || reorderMutation.isPending,

    editor,
    openCreate: () => setEditor({ mode: 'create' }),
    openEdit: (category: Category) => setEditor({ mode: 'edit', category }),
    closeEditor: () => setEditor(null),
    save: (input: CategoryInput) =>
      saveMutation.mutate({ id: editor?.mode === 'edit' ? editor.category.id : null, input }),
    isSaving: saveMutation.isPending,
    saveError,
    editingHasChildren: editor?.mode === 'edit' ? hasChildren(categories, editor.category.id) : false,

    pendingDelete,
    openDelete: (category: Category) => setPendingDelete(category),
    cancelDelete: () => setPendingDelete(null),
    confirmDelete: () => {
      if (pendingDelete) removeMutation.mutate(pendingDelete.id)
    },

    reorderEnabled,
    draggedId,
    moveByButton: (id: string, direction: 'up' | 'down') => reorder(moveSibling(categories, id, direction)),
    edgeFlags: (id: string) => {
      const target = categories.find((item) => item.id === id)
      const siblings = target ? getSiblings(categories, target.parentId) : []
      return { first: siblings[0]?.id === id, last: siblings[siblings.length - 1]?.id === id }
    },
    dnd: {
      start: (id: string) => setDraggedId(id),
      end: () => setDraggedId(null),
      canDropOn: (targetId: string) => {
        if (!draggedId || draggedId === targetId) return false
        const dragged = categories.find((item) => item.id === draggedId)
        const target = categories.find((item) => item.id === targetId)
        return Boolean(dragged && target && dragged.parentId === target.parentId)
      },
      drop: (targetId: string) => {
        if (draggedId) reorder(reorderOnDrop(categories, draggedId, targetId))
        setDraggedId(null)
      },
    },
  }
}
