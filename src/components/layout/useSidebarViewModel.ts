import { useAppDispatch, useAppSelector } from '@/app/store/hooks'
import { uiActions } from '@/app/store/uiSlice'
import { ROLE_LABELS } from '@/constants/roles'
import { useMediaQuery } from '@/hooks/useMediaQuery'

// Tablet widths always render the icon rail; the manual toggle only applies on desktop.
const TABLET_QUERY = '(min-width: 768px) and (max-width: 1023px)'

export function useSidebarViewModel() {
  const dispatch = useAppDispatch()
  const userCollapsed = useAppSelector((state) => state.ui.sidebarCollapsed)
  const mobileOpen = useAppSelector((state) => state.ui.mobileNavOpen)
  const user = useAppSelector((state) => state.auth.user)
  const isTablet = useMediaQuery(TABLET_QUERY)

  return {
    collapsed: isTablet || userCollapsed,
    canToggle: !isTablet,
    mobileOpen,
    userName: user?.name ?? '',
    userRole: user ? ROLE_LABELS[user.role] : '',
    toggle: () => dispatch(uiActions.toggleSidebar()),
    closeMobile: () => dispatch(uiActions.setMobileNavOpen(false)),
  }
}
