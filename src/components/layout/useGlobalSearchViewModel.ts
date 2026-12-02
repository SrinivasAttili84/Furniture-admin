import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { useNavigate } from 'react-router'
import { NAV_ITEMS, type NavItem } from '@/constants/navigation'

// Searches navigable admin pages only. Business-data search is added with each module.
export function useGlobalSearchViewModel() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [query, setQueryState] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  const shortcutLabel = useMemo(
    () => (navigator.userAgent.includes('Mac') ? '⌘K' : 'Ctrl K'),
    [],
  )

  const results = useMemo<NavItem[]>(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return []
    return NAV_ITEMS.filter((item) => item.label.toLowerCase().includes(normalized))
  }, [query])

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
        setIsOpen(true)
      }
    }
    document.addEventListener('keydown', handleShortcut)
    return () => document.removeEventListener('keydown', handleShortcut)
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isOpen])

  const setQuery = useCallback((value: string) => {
    setQueryState(value)
    setActiveIndex(0)
    setIsOpen(true)
  }, [])

  const open = useCallback(() => setIsOpen(true), [])

  const select = useCallback(
    (item: NavItem) => {
      navigate(item.path)
      setQueryState('')
      setIsOpen(false)
      inputRef.current?.blur()
    },
    [navigate],
  )

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => Math.min(index + 1, Math.max(results.length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter') {
      const item = results[activeIndex]
      if (item) {
        event.preventDefault()
        select(item)
      }
    } else if (event.key === 'Escape') {
      setQueryState('')
      setIsOpen(false)
    }
  }

  return {
    containerRef,
    inputRef,
    query,
    setQuery,
    results,
    activeIndex,
    setActiveIndex,
    isOpen,
    open,
    select,
    onKeyDown,
    shortcutLabel,
  }
}
