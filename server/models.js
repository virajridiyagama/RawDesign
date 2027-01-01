import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  proUntil: { type: Date, default: null },
  phone: { type: String, default: '', index: true }, // one free trial for each number
  trialUntil: { type: Date, default: null }, // kept apart from proUntil, which only paid time uses
  lastSeen: { type: Date, default: null }, // when the site was last open: who is online
  passwordChangedAt: { type: Date, default: null }, // sign-ins older than this stop working
  blocked: { type: Boolean, default: false }, // set from the admin panel
  brand: { colors: { type: [String], default: [] }, logo: { type: String, default: '' } },
  mine: { type: Object, default: null }, // class name and usual paper design, for new papers
  ai: { month: { type: String, default: '' }, count: { type: Number, default: 0 } }, // AI pictures made this month
  usage: { month: { type: String, default: '' }, count: { type: Number, default: 0 } },
}, { timestamps: true })

const docSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['paper', 'cover', 'post', 'design'], required: true },
  title: { type: String, default: '', maxlength: 160 },
  template: { type: Boolean, default: false }, // a paper layout the teacher starts new papers from
  folder: { type: String, default: '', maxlength: 40 }, // the teacher's own grouping
  thumb: { type: String, default: '' }, // small JPEG data URL for the project list
  data: { type: mongoose.Schema.Types.Mixed, required: true }, // packed, see pack.js; plain in older ones
}, { timestamps: true, minimize: false })

// A teacher's own picture library, shared by every design and paper.
const uploadSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, default: '', maxlength: 120 },
  thumb: { type: String, default: '' },
  url: { type: mongoose.Schema.Types.Mixed, required: true }, // packed, see pack.js; a plain data URL in older ones
  w: Number,
  h: Number,
}, { timestamps: true })

// A teacher's own questions, kept to be used again in other papers. A whole section (a passage with its questions) is one entry.
const questionSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, required: true },
  whole: { type: Boolean, default: false },
  text: { type: String, default: '' }, // its first words, for the list and for searching
  hash: { type: String, default: '' }, // the same question is not kept twice
  subject: { type: String, default: '' },
  grade: { type: String, default: '' },
  topic: { type: String, default: '' },
  level: { type: String, default: '' }, // easy, medium, hard
  marks: { type: String, default: '' },
  answered: { type: Boolean, default: false },
  picture: { type: Boolean, default: false },
  size: { type: Number, default: 0 },
  used: { type: Number, default: 0 },
  usedAt: { type: Date, default: null },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  assets: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true, minimize: false })

export const Question = mongoose.model('Question', questionSchema)
export const User = mongoose.model('User', userSchema)
export const Doc = mongoose.model('Doc', docSchema)
export const Upload = mongoose.model('Upload', uploadSchema)

// The four below are shared with the separate admin project (rawdesign-admin):
// a change to a field here has to be made there too.

// Who did what. Kept for one year.
const activitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  email: String,
  action: String, // register, login, save, delete, upload, download, ai
  detail: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now, expires: 365 * 86400 },
})
// One document, _id "site", edited from the admin panel.
const settingSchema = new mongoose.Schema({
  _id: String,
  freeLimit: Number,
  price: { type: String, default: '' },
  uploadDays: Number, // library pictures older than this are removed; 0 or unset: never
  uploadSince: Date,
  announcement: { type: String, default: '' },
  annType: String, // info, warn, good
  annAudience: String, // all, visitors, free, pro
  annUntil: Date,
  goal: Number, // used by the admin panel only
  maintenance: Boolean,
  off: { register: Boolean, upload: Boolean, ai: Boolean, download: Boolean }, // features switched off
})

// What was asked of the server and how it went, without any content. Kept for 30 days.
const requestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, index: true },
  email: String,
  category: String,
  method: String,
  path: String,
  status: Number,
  ms: Number,
  error: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now, expires: 30 * 86400 },
})

export const Activity = mongoose.model('Activity', activitySchema)
export const Setting = mongoose.model('Setting', settingSchema)
export const RequestLog = mongoose.model('RequestLog', requestSchema)
