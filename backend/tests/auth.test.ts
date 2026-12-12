import request from 'supertest'
import { describe, expect, it } from 'vitest'
import app from '../src/app.js'

const user = { name: 'Akhilesh', email: 'akhilesh@test.com', password: 'secret123' }

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token without the password', async () => {
    const res = await request(app).post('/api/auth/register').send(user)
    expect(res.status).toBe(201)
    expect(res.body.token).toBeTypeOf('string')
    expect(res.body.user).toMatchObject({ name: user.name, email: user.email, role: 'user' })
    expect(res.body.user.password).toBeUndefined()
  })

  it('ignores a role sent by the client so nobody can self-promote to admin', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...user, role: 'admin' })
    expect(res.body.user.role).toBe('user')
  })

  it('rejects a duplicate email', async () => {
    await request(app).post('/api/auth/register').send(user)
    const res = await request(app).post('/api/auth/register').send(user)
    expect(res.status).toBe(409)
    expect(res.body.message).toMatch(/already/i)
  })

  it.each([
    [{ ...user, email: 'not-an-email' }, /email/i],
    [{ ...user, password: '123' }, /password/i],
    [{ ...user, name: '' }, /name/i],
  ])('rejects invalid input %#', async (body, message) => {
    const res = await request(app).post('/api/auth/register').send(body)
    expect(res.status).toBe(400)
    expect(res.body.message).toMatch(message)
  })
})

describe('POST /api/auth/login', () => {
  it('logs in with correct credentials', async () => {
    await request(app).post('/api/auth/register').send(user)
    const res = await request(app).post('/api/auth/login').send({ email: user.email, password: user.password })
    expect(res.status).toBe(200)
    expect(res.body.token).toBeTypeOf('string')
    expect(res.body.user.email).toBe(user.email)
  })

  it.each([
    { email: user.email, password: 'wrong-pass' },
    { email: 'nobody@test.com', password: user.password },
  ])('returns 401 for bad credentials', async (body) => {
    await request(app).post('/api/auth/register').send(user)
    const res = await request(app).post('/api/auth/login').send(body)
    expect(res.status).toBe(401)
    expect(res.body.message).toBe('Invalid email or password')
  })
})
