export const env = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8000/api/v1',
  useMockServices: import.meta.env.VITE_USE_MOCK_SERVICES !== 'false',
  requestTimeoutMs: 15000,
} as const
