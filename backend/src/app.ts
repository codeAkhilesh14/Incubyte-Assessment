import express from 'express'
import cors from 'cors'
import errorHandler from './middleware/errorHandler.js'

const app = express()

app.use(express.json())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))

app.get('/api/health', (_req, res) => {
  res.json({ message: 'Backend is working' })
})

app.use(errorHandler)

export default app
