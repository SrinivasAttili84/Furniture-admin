import axios from 'axios'
import { env } from '@/config/env'
import { normalizeApiError } from '@/services/http/errors'
import { getAccessToken } from '@/services/http/session'

let unauthorizedHandler: (() => void) | null = null

export function setUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.requestTimeoutMs,
  headers: { Accept: 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      unauthorizedHandler?.()
    }
    return Promise.reject(normalizeApiError(error))
  },
)

export async function getRequest<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const { data } = await apiClient.get<T>(url, { params })
  return data
}

export async function postRequest<T, B = unknown>(url: string, body?: B): Promise<T> {
  const { data } = await apiClient.post<T>(url, body)
  return data
}

export async function putRequest<T, B = unknown>(url: string, body?: B): Promise<T> {
  const { data } = await apiClient.put<T>(url, body)
  return data
}

export async function patchRequest<T, B = unknown>(url: string, body?: B): Promise<T> {
  const { data } = await apiClient.patch<T>(url, body)
  return data
}

export async function deleteRequest(url: string): Promise<void> {
  await apiClient.delete(url)
}
