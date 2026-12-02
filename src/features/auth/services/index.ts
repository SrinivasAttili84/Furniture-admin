import { env } from '@/config/env'
import type { AuthService } from '@/features/auth/services/authService'
import { httpAuthService } from '@/features/auth/services/httpAuthService'
import { mockAuthService } from '@/features/auth/services/mockAuthService'

export const authService: AuthService = env.useMockServices ? mockAuthService : httpAuthService
