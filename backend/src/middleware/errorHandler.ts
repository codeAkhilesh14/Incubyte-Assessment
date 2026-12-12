import type { ErrorRequestHandler } from 'express'
import AppError from '../utils/AppError.js'

// Express 5 forwards rejected promises here, so controllers don't need try/catch
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) return res.status(err.status).json({ message: err.message })
  console.error(err)
  res.status(500).json({ message: 'Internal server error' })
}

export default errorHandler
