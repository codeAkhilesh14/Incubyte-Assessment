import { configureStore } from '@reduxjs/toolkit'
import { useDispatch, useSelector } from 'react-redux'
import userSlice from './userSlice'

export const store = configureStore({
  reducer: { user: userSlice },
})

// keep the session across refreshes
store.subscribe(() => localStorage.setItem('auth', JSON.stringify(store.getState().user)))

export type RootState = ReturnType<typeof store.getState>
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>()
