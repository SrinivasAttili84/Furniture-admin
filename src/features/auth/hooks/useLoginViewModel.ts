import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { useAppDispatch } from '@/app/store/hooks'
import { ROUTES } from '@/constants/routes'
import { authService } from '@/features/auth/services'
import { persistSession } from '@/features/auth/services/session'
import { loginSchema, type LoginFormValues } from '@/features/auth/schemas/loginSchema'
import { authActions } from '@/features/auth/store/authSlice'
import { normalizeApiError } from '@/services/http/errors'

interface LocationState {
  from?: string
}

export function useLoginViewModel() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
    mode: 'onTouched',
  })

  const mutation = useMutation({
    mutationFn: (values: LoginFormValues) =>
      authService.login({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      }),
    onSuccess: (result, values) => {
      persistSession(
        { user: result.user, accessToken: result.accessToken },
        values.rememberMe,
      )
      dispatch(authActions.sessionStarted(result.user))
      const from = (location.state as LocationState | null)?.from ?? ROUTES.dashboard
      navigate(from, { replace: true })
    },
  })

  return {
    form,
    submit: form.handleSubmit((values) => mutation.mutate(values)),
    isSubmitting: mutation.isPending,
    serverError: mutation.error ? normalizeApiError(mutation.error).message : null,
  }
}
