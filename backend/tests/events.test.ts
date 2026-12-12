import request from 'supertest'
import { Types } from 'mongoose'
import { beforeEach, describe, expect, it } from 'vitest'
import app from '../src/app.js'
import { createEvent, eventData, inDays, loginAs } from './helpers.js'

let admin: Record<string, string>
let user: Record<string, string>

beforeEach(async () => {
  admin = (await loginAs('admin')).auth
  user = (await loginAs('user')).auth
})

describe('auth guard', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/events')
    expect(res.status).toBe(401)
  })

  it('returns 401 for a tampered token', async () => {
    const res = await request(app).get('/api/events').set({ Authorization: 'Bearer not.a.token' })
    expect(res.status).toBe(401)
  })
})

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const res = await request(app).post('/api/events').set(admin).send(eventData({ code: 'evt-001' }))
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ code: 'EVT-001', name: 'Arijit Singh Live', category: 'concert', price: 1500, seats: 100 })
    expect(res.body._id).toBeDefined()
  })

  it('forbids normal users', async () => {
    const res = await request(app).post('/api/events').set(user).send(eventData())
    expect(res.status).toBe(403)
  })

  it('rejects a duplicate event code', async () => {
    await createEvent()
    const res = await request(app).post('/api/events').set(admin).send(eventData({ name: 'Another show' }))
    expect(res.status).toBe(409)
    expect(res.body.message).toBe('Event code already exists')
  })

  it.each([
    [{ category: 'party' }, /category/i],
    [{ price: -10 }, /price/i],
    [{ seats: 10.5 }, /seats/i],
    [{ date: inDays(-1) }, /future/i],
    [{ name: '' }, /name/i],
  ])('rejects invalid data %#', async (overrides, message) => {
    const res = await request(app).post('/api/events').set(admin).send(eventData(overrides))
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(message)
  })
})

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await createEvent({ code: 'LATER', date: inDays(10) })
    await createEvent({ code: 'SOON', date: inDays(1) })
    await createEvent({ code: 'PAST', date: inDays(-1) })
    const res = await request(app).get('/api/events').set(user)
    expect(res.status).toBe(200)
    expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATER'])
  })
})

describe('PUT /api/events/:id', () => {
  it('lets an admin update an event', async () => {
    const event = await createEvent()
    const res = await request(app).put(`/api/events/${event.id}`).set(admin).send({ price: 2000, venue: 'Wankhede' })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ price: 2000, venue: 'Wankhede', code: 'EVT-001' })
  })

  it('rejects changing the code to one that is taken', async () => {
    await createEvent({ code: 'TAKEN' })
    const event = await createEvent()
    const res = await request(app).put(`/api/events/${event.id}`).set(admin).send({ code: 'taken' })
    expect(res.status).toBe(409)
  })

  it('returns 404 for an unknown event and 400 for a bad id', async () => {
    const missing = await request(app).put(`/api/events/${new Types.ObjectId()}`).set(admin).send({ price: 1 })
    const bad = await request(app).put('/api/events/abc').set(admin).send({ price: 1 })
    expect(missing.status).toBe(404)
    expect(bad.status).toBe(400)
  })

  it('forbids normal users', async () => {
    const event = await createEvent()
    const res = await request(app).put(`/api/events/${event.id}`).set(user).send({ price: 1 })
    expect(res.status).toBe(403)
  })
})

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const event = await createEvent()
    const res = await request(app).delete(`/api/events/${event.id}`).set(admin)
    expect(res.status).toBe(200)
    const list = await request(app).get('/api/events').set(admin)
    expect(list.body).toHaveLength(0)
  })

  it('returns 404 when the event does not exist', async () => {
    const res = await request(app).delete(`/api/events/${new Types.ObjectId()}`).set(admin)
    expect(res.status).toBe(404)
  })

  it('forbids normal users', async () => {
    const event = await createEvent()
    const res = await request(app).delete(`/api/events/${event.id}`).set(user)
    expect(res.status).toBe(403)
  })
})

describe('POST /api/events/:id/add-seats', () => {
  it('adds seats to an event', async () => {
    const event = await createEvent({ seats: 10 })
    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(admin).send({ seats: 50 })
    expect(res.status).toBe(200)
    expect(res.body.seats).toBe(60)
  })

  it.each([0, -5, 2.5, 'ten'])('rejects an invalid seat count (%s)', async (seats) => {
    const event = await createEvent({ seats: 10 })
    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(admin).send({ seats })
    expect(res.status).toBe(400)
  })

  it('forbids normal users', async () => {
    const event = await createEvent()
    const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(user).send({ seats: 5 })
    expect(res.status).toBe(403)
  })
})
