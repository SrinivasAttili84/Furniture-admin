import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthUser } from '@/features/auth/types'

export interface AuthState {
  user: AuthUser | null
}

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null } as AuthState,
  reducers: {
    sessionStarted(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload
    },
    sessionEnded(state) {
      state.user = null
    },
  },
})

export const authActions = authSlice.actions
export const authReducer = authSlice.reducer
