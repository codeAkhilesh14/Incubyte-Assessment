import express from 'express'
import cors from 'cors'
import connectDb from './config/connectDB.js'
import errorHandler from './middleware/errorHandler.js'
import authRouter from './route/authRoute.js'
import eventRouter from './route/eventRoute.js'
import bookingRouter from './route/bookingRoute.js'

const app = express()

app.use(express.json())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))

// lazy connect so the app also works when deployed as a serverless function
app.use(async (_req, _res, next) => {
  await connectDb()
  next()
})

app.get('/api/health', (_req, res) => {
  res.json({ message: 'Backend is working' })
})

app.use('/api/auth', authRouter)
app.use('/api/events', eventRouter)
app.use('/api/bookings', bookingRouter)

app.use(errorHandler)

export default app
