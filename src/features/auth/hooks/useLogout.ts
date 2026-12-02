import { useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { useAppDispatch } from '@/app/store/hooks'
import { ROUTES } from '@/constants/routes'
import { authService } from '@/features/auth/services'
import { clearSession } from '@/features/auth/services/session'
import { authActions } from '@/features/auth/store/authSlice'

export function useLogout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // The local session is ended regardless of whether the server call succeeded.
    }
    clearSession()
    queryClient.clear()
    dispatch(authActions.sessionEnded())
    navigate(ROUTES.login, { replace: true })
  }, [dispatch, navigate, queryClient])
}
