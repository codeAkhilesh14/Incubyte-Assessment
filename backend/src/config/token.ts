import jwt from 'jsonwebtoken'
import type { UserRole } from '../model/userModel.js'

export type TokenPayload = { id: string; role: UserRole }

// req.user is set by isAuth. Declared here (not in a .d.ts) so it's part of the import graph on every build
declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload
    }
  }
}

// role lives in the token so protected routes don't need a db lookup on every request
export const genToken = (payload: TokenPayload) =>
  jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn: '7d' })

export const verifyToken = (token: string) => jwt.verify(token, process.env.JWT_SECRET as string) as TokenPayload
