// Creates (or promotes) the admin account from ADMIN_EMAIL / ADMIN_PASSWORD and,
// if the events collection is empty, adds a few demo events.
// Admins can't be created through the public register endpoint on purpose.
import 'dotenv/config'
import mongoose from 'mongoose'
import connectDb from '../config/connectDB.js'
import User from '../model/userModel.js'
import Event from '../model/eventModel.js'

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env')

const inDays = (days: number, hour = 19) => {
  const date = new Date(Date.now() + days * 864e5)
  date.setHours(hour, 0, 0, 0)
  return date
}

const demoEvents = [
  { code: 'CONC-101', name: 'Arijit Singh Live in Concert', venue: 'NSCI Dome, Mumbai', category: 'concert', date: inDays(6), price: 2499, seats: 240 },
  { code: 'CONF-201', name: 'React India Conference', venue: 'Taj Convention Centre, Goa', category: 'conference', date: inDays(12, 10), price: 4999, seats: 400 },
  { code: 'SPRT-301', name: 'Mumbai Indians vs Chennai Super Kings', venue: 'Wankhede Stadium, Mumbai', category: 'sports', date: inDays(9, 20), price: 1800, seats: 12 },
  { code: 'THTR-401', name: 'Mughal-e-Azam: The Musical', venue: 'Jamshed Bhabha Theatre, Mumbai', category: 'theatre', date: inDays(15), price: 1500, seats: 150 },
  { code: 'CMDY-501', name: 'Stand-up Night with Zakir Khan', venue: 'Phoenix Marketcity, Pune', category: 'comedy', date: inDays(4, 21), price: 999, seats: 0 },
  { code: 'FEST-601', name: 'Sunburn Festival 2027', venue: 'Vagator Beach, Goa', category: 'festival', date: inDays(25, 16), price: 3500, seats: 1200 },
  { code: 'CONF-202', name: 'AI & Cloud Summit', venue: 'BIEC, Bengaluru', category: 'conference', date: inDays(19, 9), price: 2999, seats: 320 },
  { code: 'CONC-102', name: 'Prateek Kuhad: Unplugged', venue: 'Jawaharlal Nehru Stadium, Delhi', category: 'concert', date: inDays(30), price: 1999, seats: 500 },
]

await connectDb()

const admin = (await User.findOne({ email: ADMIN_EMAIL })) ?? new User({ name: 'Admin', email: ADMIN_EMAIL })
admin.set({ role: 'admin', password: ADMIN_PASSWORD })
await admin.save()
console.log(`Admin ready: ${ADMIN_EMAIL}`)

if (!(await Event.exists({}))) {
  await Event.insertMany(demoEvents)
  console.log(`Added ${demoEvents.length} demo events`)
}

await mongoose.disconnect()
