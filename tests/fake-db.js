// In-memory stand-in for the two Mongoose models, so tests run without MongoDB.
// It covers only the query shapes the app uses.
import mongoose from 'mongoose'
import { Activity, Doc, Question, RequestLog, Setting, Upload, User } from '../server/models.js'

const get = (o, path) => path.split('.').reduce((x, k) => x?.[k], o)
const matches = (row, q) => Object.entries(q).every(([k, v]) => {
  const x = get(row, k)
  if (v && v.$ne !== undefined) return x !== v.$ne
  if (v && v.$lt !== undefined) return x < v.$lt
  return String(x) === String(v)
})
const query = (rows) => Object.assign(Promise.resolve(rows), { sort: () => query(rows), limit: () => query(rows) })

function fake(Model, defaults) {
  const rows = []
  Model.create = async (data) => {
    const id = new mongoose.Types.ObjectId()
    const row = { ...defaults(), ...structuredClone({ ...data, owner: undefined }), owner: data.owner, _id: id, id: String(id), updatedAt: new Date() }
    row.save = async () => row
    rows.push(row)
    return row
  }
  Model.findOne = async (q) => rows.find((r) => matches(r, q)) || null
  Model.findById = async (id) => rows.find((r) => r.id === String(id)) || null
  Model.exists = async (q) => rows.some((r) => matches(r, q))
  Model.find = (q = {}) => query(rows.filter((r) => matches(r, q)))
  Model.countDocuments = async (q) => rows.filter((r) => matches(r, q)).length
  Model.findOneAndUpdate = async (q, update) => {
    const row = rows.find((r) => matches(r, q))
    return row ? Object.assign(row, update) : null
  }
  Model.updateOne = async (q, update) => {
    const row = rows.find((r) => matches(r, q))
    if (!row) return { matchedCount: 0, modifiedCount: 0 }
    if (update.$inc) for (const [k, n] of Object.entries(update.$inc)) { const [a, b] = k.split('.'); row[a][b] += n }
    else Object.assign(row, structuredClone(update))
    return { matchedCount: 1, modifiedCount: 1 }
  }
  Model.deleteMany = async (q) => {
    let n = 0
    for (let i = rows.length - 1; i >= 0; i--) if (matches(rows[i], q)) { rows.splice(i, 1); n++ }
    return { deletedCount: n }
  }
  Model.deleteOne = async (q) => {
    const i = rows.findIndex((r) => matches(r, q))
    if (i < 0) return { deletedCount: 0 }
    rows.splice(i, 1)
    return { deletedCount: 1 }
  }
  return rows
}

export const installFakeDb = () => ({
  users: fake(User, () => ({ role: 'user', proUntil: null, ai: { month: '', count: 0 }, usage: { month: '', count: 0 } })),
  uploads: fake(Upload, () => ({ name: '' })),
  docs: fake(Doc, () => ({ title: '' })),
  questions: fake(Question, () => ({ used: 0 })),
  activity: fake(Activity, () => ({})),
  requests: fake(RequestLog, () => ({})),
  settings: fake(Setting, () => ({})),
})
