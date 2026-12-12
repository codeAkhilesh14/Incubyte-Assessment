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

export const myBookings = (userId: string) =>
  Booking.find({ user: userId })
    .sort({ createdAt: -1, _id: -1 })
    .populate('event', 'code name venue category date price')
    .lean()

export const cancelBooking = async (userId: string, bookingId: string) => {
  const booking = await Booking.findById(bookingId).populate<{ event: { date: Date } | null }>('event', 'date').lean()
  if (!booking) throw new AppError(404, 'Booking not found')
  if (booking.user.toString() !== userId) throw new AppError(403, 'You can only cancel your own bookings')
  if (booking.status === 'cancelled') throw new AppError(400, 'Booking is already cancelled')
  if (booking.event && booking.event.date <= new Date()) throw new AppError(400, 'Cannot cancel after the event has started')

  // flip status only if still confirmed, so two parallel cancels can't both return the seats
  const cancelled = await Booking.findOneAndUpdate(
    { _id: bookingId, status: 'confirmed' },
    { status: 'cancelled' },
    { returnDocument: 'after' },
  )
  if (!cancelled) throw new AppError(400, 'Booking is already cancelled')
  await Event.updateOne({ _id: cancelled.event }, { $inc: { seats: cancelled.tickets } })
  return cancelled
}
