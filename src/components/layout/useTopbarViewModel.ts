import { useCallback } from 'react'
import { useAppDispatch } from '@/app/store/hooks'
import { uiActions } from '@/app/store/uiSlice'

export function useTopbarViewModel() {
  const dispatch = useAppDispatch()
  const openMobileNav = useCallback(() => dispatch(uiActions.setMobileNavOpen(true)), [dispatch])
  return { openMobileNav }
}
