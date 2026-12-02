import { STORAGE_KEYS } from '@/constants/storage'
import type { AuthUser } from '@/features/auth/types'
import { setAccessToken } from '@/services/http/session'

export interface StoredSession {
  user: AuthUser
  accessToken: string
}

const isStoredSession = (value: unknown): value is StoredSession =>
  typeof value === 'object' && value !== null && 'user' in value && 'accessToken' in value

function readFrom(storage: Storage): StoredSession | null {
  try {
    const raw = storage.getItem(STORAGE_KEYS.session)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isStoredSession(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function restoreSession(): StoredSession | null {
  const session = readFrom(window.sessionStorage) ?? readFrom(window.localStorage)
  setAccessToken(session?.accessToken ?? null)
  return session
}

export function clearSession(): void {
  window.sessionStorage.removeItem(STORAGE_KEYS.session)
  window.localStorage.removeItem(STORAGE_KEYS.session)
  setAccessToken(null)
}

// "Remember me" keeps the session across browser restarts (localStorage);
// otherwise it lasts only for this tab (sessionStorage).
export function persistSession(session: StoredSession, rememberMe: boolean): void {
  clearSession()
  const storage = rememberMe ? window.localStorage : window.sessionStorage
  storage.setItem(STORAGE_KEYS.session, JSON.stringify(session))
  setAccessToken(session.accessToken)
}
