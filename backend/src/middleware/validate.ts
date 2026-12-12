import type { RequestHandler } from 'express'
import type { ZodType } from 'zod'
import AppError from '../utils/AppError.js'

// parses req.body against a zod schema; unknown fields (like "role" on register) get stripped
const validate =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {})
    if (!result.success) throw new AppError(400, result.error.issues[0].message)
    req.body = result.data
    next()
  }

export default validate
