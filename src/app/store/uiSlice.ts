import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

// Global UI state only. Transient, component-scoped state (popovers, search text) stays local.
export interface UiState {
  sidebarCollapsed: boolean
  mobileNavOpen: boolean
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: { sidebarCollapsed: false, mobileNavOpen: false } as UiState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed
    },
    setMobileNavOpen(state, action: PayloadAction<boolean>) {
      state.mobileNavOpen = action.payload
    },
  },
})

export const uiActions = uiSlice.actions
export const uiReducer = uiSlice.reducer
