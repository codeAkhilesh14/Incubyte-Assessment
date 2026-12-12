import Event from '../model/eventModel.js'
import AppError from '../utils/AppError.js'

export const orNotFound = async <T>(query: PromiseLike<T | null>) => {
  const doc = await query
  if (!doc) throw new AppError(404, 'Event not found')
  return doc
}

const after = { returnDocument: 'after', runValidators: true } as const

export const createEvent = (data: object) => Event.create(data)

export const listUpcoming = () => Event.find({ date: { $gt: new Date() } }).sort({ date: 1 }).lean()

export const updateEvent = (id: string, data: object) => orNotFound(Event.findByIdAndUpdate(id, data, after))

export const deleteEvent = (id: string) => orNotFound(Event.findByIdAndDelete(id))

// $inc is atomic, so concurrent admin updates can't overwrite each other
export const addSeats = (id: string, seats: number) => orNotFound(Event.findByIdAndUpdate(id, { $inc: { seats } }, after))
