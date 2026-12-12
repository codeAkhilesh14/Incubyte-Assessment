import request from 'supertest'
import { Types } from 'mongoose'
import { beforeEach, describe, expect, it } from 'vitest'
import app from '../src/app.js'
import Booking from '../src/model/bookingModel.js'
import Event from '../src/model/eventModel.js'
import { createEvent, inDays, loginAs } from './helpers.js'

let owner: Awaited<ReturnType<typeof loginAs>>
let other: Awaited<ReturnType<typeof loginAs>>

const book = async (eventId: string, tickets: number, auth = owner.auth) =>
  (await request(app).post(`/api/events/${eventId}/book`).set(auth).send({ tickets })).body
const cancel = (bookingId: string, auth = owner.auth) => request(app).post(`/api/bookings/${bookingId}/cancel`).set(auth)

beforeEach(async () => {
  owner = await loginAs()
  other = await loginAs()
})

describe('GET /api/bookings/me', () => {
  it("returns only the logged-in user's bookings, newest first, with event details", async () => {
    const concert = await createEvent({ code: 'A', name: 'Concert' })
    const match = await createEvent({ code: 'B', name: 'Match' })
    await book(concert.id, 1)
    await book(match.id, 2)
    await book(match.id, 3, other.auth)

    const res = await request(app).get('/api/bookings/me').set(owner.auth)
    expect(res.status).toBe(200)
    expect(res.body.map((b: { event: { name: string } }) => b.event.name)).toEqual(['Match', 'Concert'])
    expect(res.body[0]).toMatchObject({ tickets: 2, status: 'confirmed', event: { venue: 'NSCI Dome, Mumbai' } })
  })

  it('keeps the price paid even if the event price changes later', async () => {
    const event = await createEvent({ price: 1000 })
    await book(event.id, 2)
    await Event.updateOne({ _id: event.id }, { price: 5000 })
    const res = await request(app).get('/api/bookings/me').set(owner.auth)
    expect(res.body[0].totalPrice).toBe(2000)
  })

  it('requires login', async () => {
    expect((await request(app).get('/api/bookings/me')).status).toBe(401)
  })
})

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels the booking and returns the tickets to the event', async () => {
    const event = await createEvent({ seats: 10 })
    const booking = await book(event.id, 4)
    const res = await cancel(booking._id)
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('cancelled')
    expect((await Event.findById(event.id))?.seats).toBe(10)
  })

  it('cannot cancel the same booking twice', async () => {
    const event = await createEvent({ seats: 10 })
    const booking = await book(event.id, 4)
    await cancel(booking._id)
    const res = await cancel(booking._id)
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Booking is already cancelled')
    expect((await Event.findById(event.id))?.seats).toBe(10)
  })

  it('only lets the person who booked cancel', async () => {
    const event = await createEvent({ seats: 10 })
    const booking = await book(event.id, 4)
    const res = await cancel(booking._id, other.auth)
    expect(res.status).toBe(403)
    expect((await Event.findById(event.id))?.seats).toBe(6)
  })

  it('cannot cancel after the event has started', async () => {
    const event = await createEvent({ date: inDays(-1), seats: 10 })
    const booking = await Booking.create({ user: owner.user.id, event: event.id, tickets: 2, totalPrice: 3000 })
    const res = await cancel(booking.id)
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Cannot cancel after the event has started')
    expect((await Event.findById(event.id))?.seats).toBe(10)
  })

  it('returns 404 for an unknown booking', async () => {
    expect((await cancel(new Types.ObjectId().toString())).status).toBe(404)
  })

  it('only one of two simultaneous cancels goes through', async () => {
    const event = await createEvent({ seats: 10 })
    const booking = await book(event.id, 4)
    const results = await Promise.all([cancel(booking._id), cancel(booking._id), cancel(booking._id)])
    expect(results.filter((r) => r.status === 200)).toHaveLength(1)
    expect((await Event.findById(event.id))?.seats).toBe(10)
  })
})
