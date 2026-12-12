import { Types } from 'mongoose'
import User, { type UserRole } from '../src/model/userModel.js'
import Event from '../src/model/eventModel.js'
import { genToken } from '../src/config/token.js'

const DAY = 24 * 60 * 60 * 1000
export const inDays = (days: number) => new Date(Date.now() + days * DAY).toISOString()

// creates a user straight in the db and returns a ready-to-use Authorization header
export const loginAs = async (role: UserRole = 'user') => {
  const user = await User.create({ name: role, email: `${role}-${new Types.ObjectId()}@test.com`, password: 'secret123', role })
  return { user, auth: { Authorization: `Bearer ${genToken({ id: user.id, role })}` } }
}

export const eventData = (overrides: Record<string, unknown> = {}) => ({
  code: 'EVT-001',
  name: 'Arijit Singh Live',
  venue: 'NSCI Dome, Mumbai',
  category: 'concert',
  date: inDays(7),
  price: 1500,
  seats: 100,
  ...overrides,
})

export const createEvent = (overrides: Record<string, unknown> = {}) => Event.create(eventData(overrides))
