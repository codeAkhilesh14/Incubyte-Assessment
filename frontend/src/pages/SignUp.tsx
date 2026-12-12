import { useState, type ChangeEvent, type FormEvent } from 'react'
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

const SignUp = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const update = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value })
  const mismatch = form.confirm.length > 0 && form.confirm !== form.password

  const [handleSignUp, loading] = useSubmit(async (e: FormEvent) => {
    e.preventDefault()
    if (mismatch) return toast.error('Passwords do not match')
    const { confirm: _confirm, ...body } = form
    const { data } = await api.post('/auth/register', body)
    dispatch(setAuth(data))
    toast.success('Account created')
    navigate('/')
  })

  return (
    <AuthLayout title='Create your account' subtitle='It takes less than a minute.'>
      <form onSubmit={handleSignUp} className='space-y-4'>
        <Field label='Full name' placeholder='Akhilesh Verma' autoComplete='name' required autoFocus value={form.name} onChange={update('name')} />
        <Field label='Email' type='email' placeholder='you@example.com' autoComplete='email' required value={form.email} onChange={update('email')} />
        <PasswordField label='Password' placeholder='At least 6 characters' autoComplete='new-password' minLength={6} required
          value={form.password} onChange={update('password')} />
        <PasswordField label='Confirm password' placeholder='Repeat your password' autoComplete='new-password' required
          value={form.confirm} onChange={update('confirm')} aria-invalid={mismatch} />
        {mismatch && <p className='-mt-2 text-xs text-red-500'>Passwords do not match</p>}
        <button className='btn btn-primary w-full py-3' disabled={loading}>{loading && <Spinner />} Create account</button>
      </form>
      <p className='mt-6 text-center text-sm text-neutral-500'>
        Already have an account? <Link to='/login' className='font-medium text-neutral-900 hover:underline dark:text-white'>Sign in</Link>
      </p>
    </AuthLayout>
  )
}

export default SignUp
