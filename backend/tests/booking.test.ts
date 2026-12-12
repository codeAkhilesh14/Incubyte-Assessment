import request from 'supertest'
import { Types } from 'mongoose'
import { beforeEach, describe, expect, it } from 'vitest'
import app from '../src/app.js'
import Event from '../src/model/eventModel.js'
import { createEvent, inDays, loginAs } from './helpers.js'

let auth: Record<string, string>
let userId: string

const book = (eventId: string, body: object) => request(app).post(`/api/events/${eventId}/book`).set(auth).send(body)
const seatsLeft = async (eventId: string) => (await Event.findById(eventId).lean())?.seats

beforeEach(async () => {
  const login = await loginAs()
  auth = login.auth
  userId = login.user.id
})

describe('POST /api/events/:id/book', () => {
  it('books tickets, stores the booking and reduces seats', async () => {
    const event = await createEvent({ price: 1500, seats: 100 })
    const res = await book(event.id, { tickets: 2 })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ user: userId, event: event.id, tickets: 2, totalPrice: 3000, status: 'confirmed' })
    expect(new Date(res.body.createdAt).getTime()).toBeLessThanOrEqual(Date.now())
    expect(await seatsLeft(event.id)).toBe(98)
  })

  it('allows booking every last seat', async () => {
    const event = await createEvent({ seats: 3 })
    expect((await book(event.id, { tickets: 3 })).status).toBe(201)
    expect(await seatsLeft(event.id)).toBe(0)
  })

  it.each([{ tickets: 0 }, { tickets: -1 }, { tickets: 1.5 }, { tickets: 'two' }, {}])(
    'rejects an invalid ticket count %o without touching seats',
    async (body) => {
      const event = await createEvent({ seats: 10 })
      const res = await book(event.id, body)
      expect(res.status).toBe(400)
      expect(res.body.message).toMatch(/ticket/i)
      expect(await seatsLeft(event.id)).toBe(10)
    },
  )

  it('rejects more tickets than seats available', async () => {
    const event = await createEvent({ seats: 5 })
    const res = await book(event.id, { tickets: 6 })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('Only 5 seats available')
    expect(await seatsLeft(event.id)).toBe(5)
  })

  it('rejects booking a sold out event', async () => {
    const event = await createEvent({ seats: 0 })
    const res = await book(event.id, { tickets: 1 })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('This event is sold out')
  })

  it('rejects booking an event that already started', async () => {
    const event = await createEvent({ date: inDays(-1) })
    const res = await book(event.id, { tickets: 1 })
    expect(res.status).toBe(400)
    expect(res.body.message).toBe('This event has already started')
    expect(await seatsLeft(event.id)).toBe(100)
  })

  it('returns 404 for an unknown event', async () => {
    const res = await book(new Types.ObjectId().toString(), { tickets: 1 })
    expect(res.status).toBe(404)
  })

  it('never oversells when many people book at the same time', async () => {
    const event = await createEvent({ seats: 5 })
    const results = await Promise.all(Array.from({ length: 12 }, () => book(event.id, { tickets: 1 })))
    expect(results.filter((r) => r.status === 201)).toHaveLength(5)
    expect(await seatsLeft(event.id)).toBe(0)
  })

  it('requires login', async () => {
    const event = await createEvent()
    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 })
    expect(res.status).toBe(401)
  })
})
