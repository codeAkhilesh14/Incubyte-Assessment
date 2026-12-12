import { Schema, model, type InferSchemaType } from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: { transform: (_doc, { password, ...user }: Record<string, unknown>) => user },
  },
)

// hash only when the password actually changed, so profile updates don't re-hash the hash
userSchema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10)
})

export type UserRole = InferSchemaType<typeof userSchema>['role']
export default model('User', userSchema)
