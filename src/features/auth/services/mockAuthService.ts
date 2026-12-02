import { DEMO_ACCOUNT } from '@/constants/demo'
import { STRINGS } from '@/constants/strings'
import type { AuthService } from '@/features/auth/services/authService'
import type { AuthUser } from '@/features/auth/types'
import { mockApiError } from '@/services/mock/mockApiError'
import { simulateLatency } from '@/services/mock/simulateLatency'

// Mock only: no real credential verification or security guarantees.
const DEMO_USER: AuthUser = {
  id: 'usr_001',
  name: 'Admin',
  email: DEMO_ACCOUNT.email,
  role: 'super_admin',
}

export const mockAuthService: AuthService = {
  async login({ email, password }) {
    await simulateLatency(700)
    const matches =
      email.trim().toLowerCase() === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password
    if (!matches) {
      throw mockApiError(401, STRINGS.auth.invalidCredentials)
    }
    return { user: DEMO_USER, accessToken: `mock-token-${Date.now()}` }
  },
  async logout() {
    await simulateLatency(200)
  },
}
