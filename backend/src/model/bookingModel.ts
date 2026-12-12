import { Schema, model } from 'mongoose'

// createdAt doubles as the booking date/time
const bookingSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    tickets: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 }, // price snapshot at booking time
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true, versionKey: false },
)

bookingSchema.index({ user: 1, createdAt: -1, _id: -1 }) // "my bookings" query

export default model('Booking', bookingSchema)
