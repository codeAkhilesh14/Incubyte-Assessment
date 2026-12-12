import { Schema, model } from 'mongoose'

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'comedy', 'festival'] as const

const eventSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    date: { type: Date, required: true, index: true }, // indexed: every listing filters/sorts by date
    price: { type: Number, required: true, min: 0 },
    seats: { type: Number, required: true, min: 0 },
  },
  { timestamps: true, versionKey: false },
)

export default model('Event', eventSchema)
