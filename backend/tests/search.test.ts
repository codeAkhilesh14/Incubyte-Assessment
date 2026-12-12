import request from 'supertest'
import { beforeEach, describe, expect, it } from 'vitest'
import app from '../src/app.js'
import { createEvent, inDays, loginAs } from './helpers.js'

let auth: Record<string, string>

const search = async (query: Record<string, string | number>) => {
  const res = await request(app).get('/api/events/search').query(query).set(auth)
  return { status: res.status, codes: Array.isArray(res.body) ? res.body.map((e: { code: string }) => e.code) : res.body }
}

beforeEach(async () => {
  auth = (await loginAs()).auth
  await Promise.all([
    createEvent({ code: 'ROCK', name: 'Rock Night', venue: 'Phoenix Arena, Pune', category: 'concert', date: inDays(2), price: 800 }),
    createEvent({ code: 'TECH', name: 'React Summit', venue: 'BIEC, Bengaluru', category: 'conference', date: inDays(5), price: 3000 }),
    createEvent({ code: 'IPL', name: 'MI vs CSK', venue: 'Wankhede, Mumbai', category: 'sports', date: inDays(9), price: 1500 }),
    createEvent({ code: 'OLD', name: 'Old Rock Show', venue: 'Pune', category: 'concert', date: inDays(-3), price: 500 }),
  ])
})

describe('GET /api/events/search', () => {
  it('matches part of the name, ignoring case, and only upcoming by default', async () => {
    expect(await search({ name: 'rock' })).toEqual({ status: 200, codes: ['ROCK'] })
  })

  it('filters by venue and category', async () => {
    expect((await search({ venue: 'mumbai' })).codes).toEqual(['IPL'])
    expect((await search({ category: 'conference' })).codes).toEqual(['TECH'])
  })

  it('filters by date range', async () => {
    expect((await search({ from: inDays(3), to: inDays(10) })).codes).toEqual(['TECH', 'IPL'])
    expect((await search({ from: inDays(-5), to: inDays(3) })).codes).toEqual(['OLD', 'ROCK'])
  })

  it('filters by price range', async () => {
    expect((await search({ minPrice: 1000, maxPrice: 2000 })).codes).toEqual(['IPL'])
    expect((await search({ maxPrice: 1000 })).codes).toEqual(['ROCK'])
  })

  it('combines filters', async () => {
    expect((await search({ category: 'concert', venue: 'pune', minPrice: 900 })).codes).toEqual([])
  })

  it('treats regex characters in the text as plain text', async () => {
    expect(await search({ name: '(.*' })).toEqual({ status: 200, codes: [] })
  })

  it.each([{ category: 'party' }, { minPrice: 'cheap' }, { from: 'yesterday' }])('rejects bad filters %o', async (query) => {
    expect((await search(query)).status).toBe(400)
  })

  it('requires login', async () => {
    const res = await request(app).get('/api/events/search')
    expect(res.status).toBe(401)
  })
})
