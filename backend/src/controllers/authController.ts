import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import User from '../model/userModel.js'
import { genToken } from '../config/token.js'
import AppError from '../utils/AppError.js'

type UserDoc = InstanceType<typeof User>

const sendAuth = (res: Response, user: UserDoc, status = 200) =>
  res.status(status).json({ token: genToken({ id: user.id, role: user.role }), user })

// duplicate email is caught by the unique index -> errorHandler returns 409
export const register = async (req: Request, res: Response) => {
  const user = await User.create(req.body)
  sendAuth(res, user, 201)
}

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body
  const user = await User.findOne({ email }).select('+password')
  // same message for both cases so we don't leak which emails are registered
  if (!user || !(await bcrypt.compare(password, user.password))) throw new AppError(401, 'Invalid email or password')
  sendAuth(res, user)
}
