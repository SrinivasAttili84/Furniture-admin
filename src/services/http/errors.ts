import axios from 'axios'
import { STRINGS } from '@/constants/strings'

export interface ApiError {
  status: number | null
  message: string
  code?: string
}

interface ErrorBody {
  message?: unknown
  detail?: unknown
  code?: unknown
}

export function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'message' in value && 'status' in value
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as ErrorBody | undefined
    const message =
      typeof body?.message === 'string'
        ? body.message
        : typeof body?.detail === 'string'
          ? body.detail
          : error.message || STRINGS.errors.generic
    return {
      status: error.response?.status ?? null,
      message,
      code: typeof body?.code === 'string' ? body.code : undefined,
    }
  }
  if (isApiError(error)) return error
  if (error instanceof Error) return { status: null, message: error.message }
  return { status: null, message: STRINGS.errors.generic }
}
