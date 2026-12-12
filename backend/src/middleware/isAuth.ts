import type { RequestHandler } from 'express'
import { verifyToken } from '../config/token.js'
import AppError from '../utils/AppError.js'

const isAuth: RequestHandler = (req, _res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer /, '')
  if (!token) throw new AppError(401, 'Please login to continue')
  try {
    req.user = verifyToken(token)
  } catch {
    throw new AppError(401, 'Session expired, please login again')
  }
  next()
}

export const isAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'admin') throw new AppError(403, 'Only admins can do this')
  next()
}

export default isAuth
