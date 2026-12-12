import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import AuthLayout from '../components/AuthLayout'
import Field from '../components/Field'
import PasswordField from '../components/PasswordField'
import Spinner from '../components/Spinner'
import useSubmit from '../customHooks/useSubmit'
import { useAppDispatch } from '../redux/store'
import { setAuth } from '../redux/userSlice'
import api from '../utils/api'

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' })
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const [handleLogin, loading] = useSubmit(async (e: FormEvent) => {
    e.preventDefault()
    const { data } = await api.post('/auth/login', form)
    dispatch(setAuth(data))
    toast.success(`Welcome back, ${data.user.name}`)
    navigate('/')
  })

  return (
    <AuthLayout title='Welcome back' subtitle='Sign in to book your next experience.'>
      <form onSubmit={handleLogin} className='space-y-4'>
        <Field label='Email' type='email' placeholder='you@example.com' autoComplete='email' required autoFocus
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <PasswordField label='Password' placeholder='••••••••' autoComplete='current-password' required
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className='btn btn-primary w-full py-3' disabled={loading}>{loading && <Spinner />} Sign in</button>
      </form>
      <p className='mt-6 text-center text-sm text-neutral-500'>
        New to Ticketly? <Link to='/signup' className='font-medium text-neutral-900 hover:underline dark:text-white'>Create an account</Link>
      </p>
    </AuthLayout>
  )
}

export default Login
