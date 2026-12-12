// Creates (or promotes) the admin account from ADMIN_EMAIL / ADMIN_PASSWORD.
// Admins can't be created through the public register endpoint on purpose.
import 'dotenv/config'
import mongoose from 'mongoose'
import connectDb from '../config/connectDB.js'
import User from '../model/userModel.js'

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env')

await connectDb()
const admin = (await User.findOne({ email: ADMIN_EMAIL })) ?? new User({ name: 'Admin', email: ADMIN_EMAIL })
admin.set({ role: 'admin', password: ADMIN_PASSWORD })
await admin.save()
console.log(`Admin ready: ${ADMIN_EMAIL}`)
await mongoose.disconnect()
