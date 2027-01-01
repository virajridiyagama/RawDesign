// The question bank: each teacher's own questions.
import crypto from 'node:crypto'
import mongoose from 'mongoose'
import { Question } from './models.js'
import { SECTION_TYPES, isAnswered, newPaper, normalizePaper } from '../shared/paper.js'
import { pack, unpack } from './pack.js'
import { parseRich, plain } from '../shared/rich.js'

export const BANK = { free: { count: 50, bytes: 5e6 }, pro: { count: 2000, bytes: 25e6 } }
const LEVELS = ['', 'easy', 'medium', 'hard']
const LISTED = 'type whole text subject grade topic level marks answered picture used usedAt createdAt'
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const tagsOf = (x) => ({ subject: str(x.subject, 80), grade: str(x.grade, 40), topic: str(x.topic, 120), level: LEVELS.includes(x.level) ? x.level : '' })

// Puts what was sent through the paper's own clean-up. Null when it is not a question.
export function readItem(x, isImage) {
  if (!x || !SECTION_TYPES[x.type] || !x.data || typeof x.data !== 'object' || Array.isArray(x.data)) return null
  const whole = Boolean(x.whole)
  const section = normalizePaper({ ...newPaper(), sections: [whole ? { ...x.data, type: x.type } : { id: 's', type: x.type, questions: [x.data] }] }).sections[0]
  const data = whole ? section : section.questions[0]
  if (!data) return null
  const assets = {}
  for (const [id, a] of Object.entries(x.assets && typeof x.assets === 'object' ? x.assets : {}).slice(0, 40)) {
    if (!/^[\w-]{1,40}$/.test(id) || !isImage(a?.url, 3000000) || !(a.w > 0 && a.w <= 8000) || !(a.h > 0 && a.h <= 8000)) return null
    assets[id] = { url: a.url, w: Number(a.w), h: Number(a.h) }
  }
  const first = section.questions[0]
  const words = [whole && section.title, whole && section.passage, first?.text, first?.parts?.[0]?.text, first?.statements?.[0]].filter((v) => typeof v === 'string' && v.trim())
  const text = plain(parseRich((whole ? words.slice(0, 3).join(' — ') : words[0]) || '')).replace(/\s+/g, ' ').slice(0, 300)
  const same = JSON.stringify([x.type, data], (k, v) => (['id', 'marks', 'newPage', 'lines', 'correct', 'ans', 'points', 'tp', 'ap'].includes(k) ? undefined : typeof v === 'string' ? v.trim() : v))
  const json = JSON.stringify([data, assets])
  return { type: x.type, whole, ...tagsOf(x), marks: str(x.marks, 30), text, hash: crypto.createHash('sha1').update(same).digest('hex'), data, assets, size: Buffer.byteLength(json), picture: Object.keys(assets).length > 0, answered: section.questions.length > 0 && section.questions.every((q) => isAnswered(q, x.type)) }
}

export function bankRoutes(app, { auth, wrap, fail, log, isPro, isImage }) {
  const owned = (req, id) => (mongoose.isValidObjectId(id) ? { _id: id, owner: req.user._id } : { _id: null })
  const room = (user) => BANK[isPro(user) ? 'pro' : 'free']

  app.get('/api/questions', auth, wrap(async (req, res) => {
    res.json({ limit: room(req.user).count, list: await Question.find({ owner: req.user._id }, LISTED).sort({ createdAt: -1 }).limit(BANK.pro.count) })
  }))
  app.post('/api/questions', auth, wrap(async (req, res) => {
    const list = Array.isArray(req.body?.list) ? req.body.list.slice(0, 200) : []
    const items = list.map((x) => readItem(x, isImage))
    if (!items.length || items.includes(null)) return fail(res, 400, 'වැරදි දත්ත.')
    const have = await Question.find({ owner: req.user._id }, 'hash size')
    const seen = new Set(have.map((x) => x.hash))
    let bytes = have.reduce((n, x) => n + (x.size || 0), 0)
    let count = have.length; let added = 0; let skipped = 0; let full = false
    const { count: most, bytes: space } = room(req.user)
    for (const x of items) {
      if (seen.has(x.hash)) { skipped++; continue }
      if (count >= most || bytes + x.size > space) { full = true; break }
      await Question.create({ owner: req.user._id, ...x, assets: x.picture ? await pack(x.assets) : {} })
      seen.add(x.hash); count++; added++; bytes += x.size
    }
    if (added) log(req.user, 'save', 'question bank: ' + added)
    if (full && !added) return fail(res, isPro(req.user) ? 400 : 402, isPro(req.user) ? 'ප්‍රශ්න බැංකුව පිරිලා. පරණ ඒවා මකන්න.' : 'නොමිලේ ප්‍රශ්න බැංකුව පිරිලා. Pro එකෙන් ප්‍රශ්න 2000ක් තියාගන්න පුළුවන්.')
    res.status(201).json({ added, skipped, full })
  }))
  // The questions themselves, to go into a paper. Notes that they were used.
  app.post('/api/questions/pick', auth, wrap(async (req, res) => {
    const ids = [...new Set(Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [])].slice(0, 100)
    const found = []
    for (const id of ids) {
      const q = await Question.findOne(owned(req, id))
      if (!q) continue
      found.push({ type: q.type, whole: q.whole, data: q.data, assets: await unpack(q.assets) })
      if (!req.body.look) await Question.updateOne({ _id: q._id }, { used: (q.used || 0) + 1, usedAt: new Date() })
    }
    return found.length ? res.json(found) : fail(res, 404, 'හමු නොවුණි.')
  }))
  app.patch('/api/questions/:id', auth, wrap(async (req, res) => {
    const q = await Question.findOneAndUpdate(owned(req, req.params.id), tagsOf(req.body || {}), { new: true })
    return q ? res.json({ ok: true }) : fail(res, 404, 'හමු නොවුණි.')
  }))
  app.delete('/api/questions/:id', auth, wrap(async (req, res) => {
    const r = await Question.deleteOne(owned(req, req.params.id))
    return r.deletedCount ? res.json({ ok: true }) : fail(res, 404, 'හමු නොවුණි.')
  }))
}
