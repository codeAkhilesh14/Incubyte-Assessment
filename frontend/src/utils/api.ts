import axios, { AxiosError } from 'axios'
import { store } from '../redux/store'
import { logout } from '../redux/userSlice'

export const serverUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({ baseURL: serverUrl })

api.interceptors.request.use((config) => {
  const { token } = store.getState().user
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// expired/invalid token -> drop the session, routes will send the user to login
api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && store.getState().user.token) store.dispatch(logout())
  return Promise.reject(error)
})

export const errorMessage = (error: unknown) =>
  (error instanceof AxiosError && error.response?.data?.message) || 'Something went wrong, please try again'

export default api
