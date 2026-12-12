import { Router } from 'express'
import isAuth, { isAdmin } from '../middleware/isAuth.js'
import validate from '../middleware/validate.js'
import { addSeats, createEvent, deleteEvent, getEvents, searchEvents, updateEvent } from '../controllers/eventController.js'
import { addSeatsSchema, createEventSchema, updateEventSchema } from '../validators/eventValidator.js'
import { bookEvent } from '../controllers/bookingController.js'
import { bookSchema } from '../validators/bookingValidator.js'

const eventRouter = Router()

eventRouter.use(isAuth)

eventRouter.get('/', getEvents)
eventRouter.get('/search', searchEvents)
eventRouter.post('/', isAdmin, validate(createEventSchema), createEvent)
eventRouter.put('/:id', isAdmin, validate(updateEventSchema), updateEvent)
eventRouter.delete('/:id', isAdmin, deleteEvent)
eventRouter.post('/:id/add-seats', isAdmin, validate(addSeatsSchema), addSeats)
eventRouter.post('/:id/book', validate(bookSchema), bookEvent)

export default eventRouter
