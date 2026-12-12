import { Router } from 'express'
import isAuth from '../middleware/isAuth.js'
import { cancelBooking, getMyBookings } from '../controllers/bookingController.js'

const bookingRouter = Router()

bookingRouter.use(isAuth)

bookingRouter.get('/me', getMyBookings)
bookingRouter.post('/:id/cancel', cancelBooking)

export default bookingRouter
