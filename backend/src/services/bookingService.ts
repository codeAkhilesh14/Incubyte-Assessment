import Booking from '../model/bookingModel.js'
import Event from '../model/eventModel.js'
import AppError from '../utils/AppError.js'
import { orNotFound } from './eventService.js'

// explains why the atomic update below matched nothing
const bookingFailure = async (eventId: string) => {
  const event = await orNotFound(Event.findById(eventId).lean())
  if (event.date <= new Date()) return new AppError(400, 'This event has already started')
  return new AppError(400, event.seats ? `Only ${event.seats} seats available` : 'This event is sold out')
}

export const bookTickets = async (userId: string, eventId: string, tickets: number) => {
  // check + decrement in a single atomic query, so two people can't grab the same last seat
  const event = await Event.findOneAndUpdate(
    { _id: eventId, date: { $gt: new Date() }, seats: { $gte: tickets } },
    { $inc: { seats: -tickets } },
    { returnDocument: 'after' },
  )
  if (!event) throw await bookingFailure(eventId)

  try {
    return await Booking.create({ user: userId, event: event._id, tickets, totalPrice: event.price * tickets })
  } catch (error) {
    await Event.updateOne({ _id: event._id }, { $inc: { seats: tickets } }) // give the seats back
    throw error
  }
}
