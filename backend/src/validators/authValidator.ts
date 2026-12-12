import { z } from 'zod'

const email = z.string().trim().toLowerCase().pipe(z.email('Please enter a valid email'))

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(50, 'Name is too long'),
  email,
  password: z.string().min(6, 'Password must be at least 6 characters long'),
})

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
})
