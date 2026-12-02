import { ENDPOINTS } from '@/services/endpoints'
import { postRequest } from '@/services/http/apiClient'
import type { AuthService } from '@/features/auth/services/authService'
import type { LoginCredentials, LoginResult } from '@/features/auth/types'

// Ready for the FastAPI backend; inactive while mock services are enabled.
export const httpAuthService: AuthService = {
  login: ({ email, password }: LoginCredentials) =>
    postRequest<LoginResult, { email: string; password: string }>(ENDPOINTS.auth.login, {
      email,
      password,
    }),
  async logout() {
    await postRequest<unknown>(ENDPOINTS.auth.logout)
  },
}
