export type AdminRole = 'super_admin' | 'manager' | 'staff'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: AdminRole
}

export interface LoginCredentials {
  email: string
  password: string
  rememberMe: boolean
}

export interface LoginResult {
  user: AuthUser
  accessToken: string
}
