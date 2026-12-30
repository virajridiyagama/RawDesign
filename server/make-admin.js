// Usage: npm run make-admin -- you@example.com   (register on the site first)
import mongoose from 'mongoose'
import { User } from './models.js'

const email = (process.argv[2] || '').toLowerCase()
await mongoose.connect(process.env.MONGODB_URI)
const r = await User.updateOne({ email }, { role: 'admin' })
console.log(r.matchedCount ? `${email} is now an admin` : `No account found for "${email}"`)
await mongoose.disconnect()
