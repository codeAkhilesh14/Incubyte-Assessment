import mongoose from 'mongoose'

// safe to call on every request: on serverless (Vercel) the connection is reused between invocations
const connectDb = async () => {
  if (mongoose.connection.readyState !== 0) return // already connected or connecting
  await mongoose.connect(process.env.MONGODB_URL as string)
  console.log('MongoDB connected successfully')
}

export default connectDb
