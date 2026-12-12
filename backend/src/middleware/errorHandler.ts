import type { ErrorRequestHandler } from 'express'
import mongoose from 'mongoose'
import { ZodError } from 'zod'
import AppError from '../utils/AppError.js'

const duplicateLabels: Record<string, string> = { email: 'Email', code: 'Event code' }

// Express 5 forwards rejected promises here, so controllers don't need try/catch
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) return res.status(err.status).json({ message: err.message })
  if (err instanceof ZodError) return res.status(400).json({ message: err.issues[0].message })
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0]
    return res.status(409).json({ message: `${duplicateLabels[field] ?? field} already exists` })
  }
  if (err instanceof mongoose.Error.CastError) return res.status(400).json({ message: `Invalid ${err.path}` })
  if (err instanceof mongoose.Error.ValidationError)
    return res.status(400).json({ message: Object.values(err.errors)[0].message })
  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
}

export default errorHandler
