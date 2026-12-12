import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { User } from '../types'

interface UserState {
  userData: User | null
  token: string | null
}

const empty: UserState = { userData: null, token: null }
const saved = localStorage.getItem('auth')

const userSlice = createSlice({
  name: 'user',
  initialState: saved ? (JSON.parse(saved) as UserState) : empty,
  reducers: {
    setAuth: (_state, action: PayloadAction<{ user: User; token: string }>) => ({
      userData: action.payload.user,
      token: action.payload.token,
    }),
    logout: () => empty,
  },
})

export const { setAuth, logout } = userSlice.actions
export default userSlice.reducer
