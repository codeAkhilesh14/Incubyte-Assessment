import { z } from 'zod'

export const bookSchema = z.object({
  tickets: z.number('Tickets must be a number').int('Tickets must be a whole number').min(1, 'Book at least 1 ticket'),
})
