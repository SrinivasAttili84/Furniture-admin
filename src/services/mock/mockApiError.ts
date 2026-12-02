import type { ApiError } from '@/services/http/errors'

export function mockApiError(status: number, message: string): ApiError {
  return { status, message }
}
