import { Router } from 'express'
import validate from '../middleware/validate.js'
import { login, register } from '../controllers/authController.js'
import { loginSchema, registerSchema } from '../validators/authValidator.js'

const authRouter = Router()

authRouter.post('/register', validate(registerSchema), register)
authRouter.post('/login', validate(loginSchema), login)

export default authRouter
