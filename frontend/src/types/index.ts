import type { CATEGORIES } from '../data/categories'

export type Category = (typeof CATEGORIES)[number]

export interface User {
  _id: string
  name: string
  email: string
  role: 'user' | 'admin'
}

export interface EventItem {
  _id: string
  code: string
  name: string
  venue: string
  category: Category
  date: string
  price: number
  seats: number
}

export type EventInput = Omit<EventItem, '_id'>

export interface Booking {
  _id: string
  event: EventItem | null // null when an admin deleted the event
  tickets: number
  totalPrice: number
  status: 'confirmed' | 'cancelled'
  createdAt: string
}

export interface EventFilters {
  name: string
  venue: string
  category: string
  from: string
  to: string
  minPrice: string
  maxPrice: string
}
