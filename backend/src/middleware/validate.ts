import type { RequestHandler } from 'express'
import type { ZodType } from 'zod'

// parses req.body against a zod schema; unknown fields (like "role" on register) get stripped.
// a ZodError is thrown on bad input and turned into a 400 by errorHandler
const validate =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    req.body = schema.parse(req.body ?? {})
    next()
  }

export default validate
