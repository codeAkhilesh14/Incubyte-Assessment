import { z } from 'zod'
import { CATEGORIES } from '../model/eventModel.js'

const required = (label: string) => z.string(`${label} is required`).trim().min(1, `${label} is required`)
const wholeNumber = (label: string) => z.number(`${label} must be a number`).int(`${label} must be a whole number`)

export const createEventSchema = z.object({
  code: required('Event code').max(20, 'Event code is too long').toUpperCase(),
  name: required('Event name'),
  venue: required('Venue'),
  category: z.enum(CATEGORIES, `Category must be one of: ${CATEGORIES.join(', ')}`),
  date: z.coerce.date('Invalid date').refine((date) => date > new Date(), 'Event date must be in the future'),
  price: z.number('Price must be a number').min(0, 'Price cannot be negative'),
  seats: wholeNumber('Seats').min(0, 'Seats cannot be negative'),
})

export const updateEventSchema = createEventSchema.partial()

export const addSeatsSchema = z.object({ seats: wholeNumber('Seats').min(1, 'Add at least 1 seat') })
