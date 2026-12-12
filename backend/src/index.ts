import 'dotenv/config'
import app from './app.js'
import connectDb from './config/connectDB.js'

const port = process.env.PORT || 8000

connectDb()
  .then(() => app.listen(port, () => console.log(`Server is running on port ${port}`)))
  .catch((error) => {
    console.error('MongoDB connection failed:', error)
    process.exit(1)
  })
