import type { LoginCredentials, LoginResult } from '@/features/auth/types'

export interface AuthService {
  login(credentials: LoginCredentials): Promise<LoginResult>
  logout(): Promise<void>
}
