import { configureStore } from '@reduxjs/toolkit'
import { authActions, authReducer } from '@/features/auth/store/authSlice'
import { clearSession, restoreSession } from '@/features/auth/services/session'
import { setUnauthorizedHandler } from '@/services/http/apiClient'
import { uiReducer } from '@/app/store/uiSlice'

const restored = restoreSession()

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
  },
  preloadedState: {
    auth: { user: restored?.user ?? null },
  },
})

// Any 401 from the API ends the local session; ProtectedRoute then redirects to login.
setUnauthorizedHandler(() => {
  clearSession()
  store.dispatch(authActions.sessionEnded())
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
