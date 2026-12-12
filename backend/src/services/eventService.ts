import Event from '../model/eventModel.js'
import AppError from '../utils/AppError.js'
import type { EventFilters } from '../validators/eventValidator.js'

export const orNotFound = async <T>(query: PromiseLike<T | null>) => {
  const doc = await query
  if (!doc) throw new AppError(404, 'Event not found')
  return doc
}

const after = { returnDocument: 'after', runValidators: true } as const

// user text goes into a regex, so escape it to avoid ReDoS / unexpected matches
const contains = (text?: string) => text && { $regex: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
const range = (min?: unknown, max?: unknown) =>
  min !== undefined || max !== undefined ? { ...(min !== undefined && { $gte: min }), ...(max !== undefined && { $lte: max }) } : undefined

export const createEvent = (data: object) => Event.create(data)

// without a "from" date only upcoming events are returned
export const searchEvents = ({ name, venue, category, from, to, minPrice, maxPrice }: EventFilters = {}) => {
  const filter = {
    name: contains(name),
    venue: contains(venue),
    category,
    date: range(from ?? new Date(), to),
    price: range(minPrice, maxPrice),
  }
  const defined = Object.fromEntries(Object.entries(filter).filter(([, value]) => value))
  return Event.find(defined).sort({ date: 1 }).lean()
}

export const updateEvent = (id: string, data: object) => orNotFound(Event.findByIdAndUpdate(id, data, after))

export const deleteEvent = (id: string) => orNotFound(Event.findByIdAndDelete(id))

// $inc is atomic, so concurrent admin updates can't overwrite each other
export const addSeats = (id: string, seats: number) => orNotFound(Event.findByIdAndUpdate(id, { $inc: { seats } }, after))
