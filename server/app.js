import bcrypt from 'bcryptjs'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import jwt from 'jsonwebtoken'
import { normalizePaper } from '../shared/paper.js'
import mongoose from 'mongoose'
import { RATIOS } from './ai.js'
import { bankRoutes } from './bank.js'
import { paperToDocx } from './docx.js'
import { open, pack, unpack } from './pack.js'
import { Activity, Doc, RequestLog, Setting, Upload, User } from './models.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
const fail = (res, status, error) => res.status(status).json({ error })
const str = (v) => (typeof v === 'string' ? v : '')
const isImage = (v, max) => typeof v === 'string' && v.length <= max && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)
const thumbOf = (v) => (isImage(v, 80000) ? v : '')
// Written without waiting: a failed log line must never stop the person's work.
const log = (user, action, detail = '') => { Activity.create({ user: user._id, email: user.email, action, detail: String(detail).slice(0, 200) }).catch((e) => console.error('activity:', e.message)) }
const blockedMessage = 'මේ account එක නවත්වලා තියෙන්නේ. WhatsApp එකෙන් අපිට කියන්න.'

const offMessage = 'මේ පහසුකම දැනට නවත්වලා තියෙන්නේ. ටිකකින් ආයෙත් බලන්න.'
const maintenanceMessage = 'Site එක නඩත්තු වෙමින් පවතිනවා. ටිකකින් ආයෙත් එන්න.'
const CATEGORY = { auth: 'Account', docs: 'Project', uploads: 'Upload', ai: 'AI', exports: 'Download', brand: 'Brand' }

export const monthKey = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit' }).format(d)

export function createApp({ jwtSecret, freeLimit = 3, makeImage = null, aiFree = 0, aiPro = 15, aiTrial = 3, trialDays = 7 }) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1)

  // The page may only run its own code, and cannot be put inside another site.
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=()',
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
    })
    if (req.secure) res.set('Strict-Transport-Security', 'max-age=31536000')
    next()
  })
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 1500, standardHeaders: true, legacyHeaders: false, message: { error: 'ටිකක් ඉඳලා ආයෙත් බලන්න.' } }))
  app.use('/api/docs', express.json({ limit: '10mb' })) // designs carry their photos
  app.use('/api/questions', express.json({ limit: '10mb' }))
  app.use(['/api/uploads', '/api/ai'], express.json({ limit: '6mb' }))
  app.use(express.json({ limit: '1mb' }))
  // A request without a body, or with something else in its place, is treated as an empty one.
  app.use('/api', (req, res, next) => { if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) req.body = {}; next() })

  // Changes, downloads and failures are noted: who, what, how it went. Never what was sent.
  app.use('/api', (req, res, next) => {
    const started = Date.now()
    const full = req.originalUrl.split('?')[0]
    const send = res.json.bind(res)
    res.json = (body) => { res.locals.error = body?.error; return send(body) }
    res.on('finish', () => {
      const word = full.endsWith('/docx') ? 'exports' : full.split('/')[2]
      // The editor saves by itself every few seconds: noting each of those would outgrow the work itself.
      if (req.method === 'PUT' && word === 'docs' && res.statusCode < 400) return
      if (word === 'public' || (req.method === 'GET' && res.statusCode < 400 && !full.endsWith('/docx'))) return
      RequestLog.create({
        user: req.user?._id, email: (req.user?.email || str(req.body?.email).trim().toLowerCase()).slice(0, 120),
        category: CATEGORY[word] || 'Other', method: req.method, path: full.replace(/[a-f0-9]{24}/gi, ':id').slice(0, 80),
        status: res.statusCode, ms: Date.now() - started, error: str(res.locals.error).slice(0, 200),
      }).catch((e) => console.error('request log:', e.message))
    })
    next()
  })

  // Set from the admin panel; read again at most twice a minute.
  let site = {}; let readAt = 0
  const settings = async () => {
    if (Date.now() - readAt > 30000) {
      try { site = (await Setting.findById('site')) || {} } catch (e) { console.error('settings:', e.message) }
      readAt = Date.now()
    }
    return site
  }
  const limit = () => (Number.isInteger(site.freeLimit) ? site.freeLimit : freeLimit)
  const owner = (u) => u?.role === 'admin'
  // A feature the admin panel has switched off. The owner can still use it.
  const unless = (name) => wrap(async (req, res, next) => ((await settings()).off?.[name] && !owner(req.user) ? fail(res, 503, offMessage) : next()))

  const paid = (u) => u.role === 'admin' || Boolean(u.proUntil && u.proUntil > new Date())
  const onTrial = (u) => !paid(u) && Boolean(u.trialUntil && u.trialUntil > new Date())
  const isPro = (u) => paid(u) || onTrial(u)
  // A trial costs money for every picture made, so it gets fewer of them.
  const aiLimit = (u) => (paid(u) ? aiPro : onTrial(u) ? aiTrial : aiFree)
  const view = (u) => ({
    mine: u.mine || null,
    id: u.id, name: u.name, email: u.email, role: u.role, pro: isPro(u), proUntil: u.proUntil, trial: onTrial(u) ? Math.ceil((u.trialUntil - Date.now()) / 86400000) : 0,
    // Downloads handed back from the admin panel show as a count below zero: a bigger allowance.
    used: u.usage.month === monthKey() ? Math.max(0, u.usage.count) : 0, freeLimit: limit() + (u.usage.month === monthKey() ? Math.max(0, -u.usage.count) : 0),
    ai: { on: Boolean(makeImage), used: u.ai?.month === monthKey() ? u.ai.count : 0, limit: aiLimit(u) },
  })
  const token = (u) => jwt.sign({ sub: u.id }, jwtSecret, { expiresIn: '30d' })
  // Eight wrong passwords lock that account's sign-in for a quarter of an hour, from anywhere.
  const misses = new Map()
  const locked = (email) => (misses.get(email)?.until || 0) > Date.now()
  const miss = (email) => {
    if (misses.size > 5000) misses.clear()
    const m = misses.get(email) || { n: 0, until: 0 }
    misses.set(email, ++m.n >= 8 ? { n: 0, until: Date.now() + 15 * 60000 } : m)
  }

  const auth = wrap(async (req, res, next) => {
    let claim
    try { claim = jwt.verify(str(req.headers.authorization).replace(/^Bearer /, ''), jwtSecret) } catch { return fail(res, 401, 'නැවත login වන්න.') }
    req.user = await User.findById(claim.sub, '-brand.logo') // the logo is large and only the brand kit needs it
    if (!req.user) return fail(res, 401, 'නැවත login වන්න.')
    // A sign-in from before the password was changed no longer counts.
    if (req.user.passwordChangedAt && claim.iat < Math.floor(new Date(req.user.passwordChangedAt) / 1000)) return fail(res, 401, 'නැවත login වන්න.')
    if (!req.user.lastSeen || Date.now() - new Date(req.user.lastSeen) > 60000) User.updateOne({ _id: req.user._id }, { lastSeen: new Date() }).catch((e) => console.error('seen:', e.message))
    if (req.user.blocked) return fail(res, 401, blockedMessage)
    await settings()
    if (site.maintenance && !owner(req.user)) return fail(res, 503, maintenanceMessage)
    next()
  })

  app.get('/api/public', wrap(async (req, res) => {
    const s = await settings()
    const live = !s.annUntil || new Date(s.annUntil) > new Date()
    res.json({
      uploadDays: s.uploadDays || 0, price: s.price || '', announcement: live ? s.announcement || '' : '', type: s.annType || 'warn', audience: s.annAudience || 'all',
      maintenance: s.maintenance ? maintenanceMessage : '',
    })
  }))

  const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'වැඩි වාර ගණනක් try කළා. විනාඩි 15කින් ආයෙත් බලන්න.' } })

  app.post('/api/auth/register', authLimiter, unless('register'), wrap(async (req, res) => {
    const name = str(req.body.name).trim()
    const email = str(req.body.email).trim().toLowerCase()
    const password = str(req.body.password)
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) return fail(res, 400, 'නම සහ නිවැරදි email එකක් දෙන්න.')
    if (password.length < 8) return fail(res, 400, 'Password එකට අවම අකුරු 8ක් අවශ්‍යයි.')
    const typed = str(req.body.phone).replace(/[\s-]/g, '')
    const phone = typed.replace(/^(\+?94|0)(?=7\d{8}$)/, '0')
    if (typed && !/^07\d{8}$/.test(phone)) return fail(res, 400, 'Phone number එක 07XXXXXXXX විදිහට දෙන්න.')
    if (await User.exists({ email })) return fail(res, 409, 'මේ email එකෙන් account එකක් තියෙනවා.')
    const trial = phone && !(await User.exists({ phone })) ? new Date(Date.now() + trialDays * 86400000) : null
    const user = await User.create({ name: name.slice(0, 80), email, phone, trialUntil: trial, passwordHash: await bcrypt.hash(password, 10) })
    await settings()
    log(user, 'register')
    res.status(201).json({ token: token(user), user: view(user) })
  }))

  app.post('/api/auth/login', authLimiter, wrap(async (req, res) => {
    const email = str(req.body.email).trim().toLowerCase()
    if (locked(email)) return fail(res, 429, 'වැරදි password කිහිප වතාවක් දුන්නා. විනාඩි 15කින් ආයෙත් බලන්න.')
    const user = await User.findOne({ email })
    if (!user || !(await bcrypt.compare(str(req.body.password), user.passwordHash))) { miss(email); return fail(res, 401, 'Email හෝ password වැරදියි.') }
    misses.delete(email)
    if (user.blocked) return fail(res, 403, blockedMessage)
    await settings()
    if (site.maintenance && !owner(user)) return fail(res, 503, maintenanceMessage)
    log(user, 'login')
    res.json({ token: token(user), user: view(user) })
  }))

  app.get('/api/me', auth, (req, res) => res.json(view(req.user)))
  app.get('/api/ping', auth, (req, res) => res.json({ ok: true })) // sent while the site is open

  app.post('/api/auth/password', authLimiter, auth, wrap(async (req, res) => {
    const next = str(req.body.next)
    if (locked(req.user.email)) return fail(res, 429, 'වැරදි password කිහිප වතාවක් දුන්නා. විනාඩි 15කින් ආයෙත් බලන්න.')
    if (!(await bcrypt.compare(str(req.body.current), req.user.passwordHash))) { miss(req.user.email); return fail(res, 400, 'දැනට තියෙන password එක වැරදියි.') }
    if (next.length < 8) return fail(res, 400, 'Password එකට අවම අකුරු 8ක් අවශ්‍යයි.')
    await User.updateOne({ _id: req.user._id }, { passwordHash: await bcrypt.hash(next, 10), passwordChangedAt: new Date() })
    misses.delete(req.user.email)
    log(req.user, 'password')
    res.json({ token: token(req.user) })
  }))

  // What goes on every new paper: the class name and the usual design.
  app.put('/api/mine', auth, wrap(async (req, res) => {
    const { school, subject, grade, look = {} } = req.body
    const s = normalizePaper({ settings: look && typeof look === 'object' ? look : {} }).settings
    const color = (v, or) => (/^#[0-9a-f]{6}$/i.test(v) ? v : or)
    req.user.mine = { school: str(school).trim().slice(0, 160), subject: str(subject).trim().slice(0, 120), grade: str(grade).trim().slice(0, 60), look: { style: s.style, border: s.border, borderColor: s.borderColor, font: s.font, size: s.size, accent: color(s.accent, '#1433c4') } }
    await req.user.save()
    res.json(view(req.user))
  }))

  // Brand kit (Pro)
  const brandView = (u) => ({ colors: u.brand?.colors || [], logo: u.brand?.logo || '' })
  app.get('/api/brand', auth, wrap(async (req, res) => res.json(brandView(await User.findById(req.user._id, 'brand')))))
  app.put('/api/brand', auth, wrap(async (req, res) => {
    if (!isPro(req.user)) return fail(res, 402, 'Brand kit එක Pro plan එකට අයිති දෙයක්.')
    const { colors, logo } = req.body
    if (!Array.isArray(colors) || colors.length > 12 || !colors.every((c) => /^#[0-9a-f]{6}$/i.test(c))) return fail(res, 400, 'වැරදි පාට.')
    if (logo && !isImage(logo, 600000)) return fail(res, 400, 'Logo එක ලොකු වැඩියි.')
    const brand = { colors, logo: str(logo) }
    await User.updateOne({ _id: req.user._id }, { brand })
    res.json(brandView({ brand }))
  }))

  const mine = (req) => (mongoose.isValidObjectId(req.params.id) ? { _id: req.params.id, owner: req.user._id } : { _id: null })

  app.get('/api/docs', auth, wrap(async (req, res) => {
    const list = await Doc.find({ owner: req.user._id }, 'type title template folder thumb updatedAt').sort({ updatedAt: -1 }).limit(200)
    res.json(list)
  }))
  app.post('/api/docs', auth, wrap(async (req, res) => {
    const { type, title, data, thumb } = req.body
    const template = req.body.template === true && type === 'paper'
    if (!['paper', 'cover', 'post', 'design'].includes(type) || !data || typeof data !== 'object') return fail(res, 400, 'වැරදි දත්ත.')
    if ((await Doc.countDocuments({ owner: req.user._id })) >= 200) return fail(res, 400, 'Save කළ හැක්කේ 200ක් පමණයි. පරණ ඒවා මකන්න.')
    const doc = await Doc.create({ owner: req.user._id, type, title: str(title).slice(0, 160), data: await pack(data), template, thumb: thumbOf(thumb) })
    log(req.user, 'save', template ? 'template' : type)
    res.status(201).json({ _id: doc._id, type, title: doc.title, template })
  }))
  app.get('/api/docs/:id', auth, wrap(async (req, res) => {
    const doc = await Doc.findOne(mine(req))
    return doc ? res.json(await open(doc)) : fail(res, 404, 'හමු නොවුණි.')
  }))
  app.put('/api/docs/:id', auth, wrap(async (req, res) => {
    const { title, data, thumb } = req.body
    if (!data || typeof data !== 'object') return fail(res, 400, 'වැරදි දත්ත.')
    const doc = await Doc.findOneAndUpdate(mine(req), { title: str(title).slice(0, 160), data: await pack(data), thumb: thumbOf(thumb) }, { new: true, projection: 'title' })
    return doc ? res.json({ _id: doc._id, title: doc.title }) : fail(res, 404, 'හමු නොවුණි.')
  }))
  // Renaming and putting into a folder, without sending the whole document.
  app.patch('/api/docs/:id', auth, wrap(async (req, res) => {
    const change = {}
    if (typeof req.body.title === 'string') change.title = req.body.title.trim().slice(0, 160)
    if (typeof req.body.folder === 'string') change.folder = req.body.folder.trim().slice(0, 40)
    if (!Object.keys(change).length) return fail(res, 400, 'වැරදි දත්ත.')
    const doc = await Doc.findOneAndUpdate(mine(req), change, { new: true, projection: 'title folder' })
    return doc ? res.json({ _id: doc._id, title: doc.title, folder: doc.folder }) : fail(res, 404, 'හමු නොවුණි.')
  }))
  app.delete('/api/docs/:id', auth, wrap(async (req, res) => {
    const r = await Doc.deleteOne(mine(req))
    if (r.deletedCount) log(req.user, 'delete', 'document')
    return r.deletedCount ? res.json({ ok: true }) : fail(res, 404, 'හමු නොවුණි.')
  }))

  // Picture library
  app.get('/api/uploads', auth, wrap(async (req, res) => {
    res.json(await Upload.find({ owner: req.user._id }, 'name thumb w h').sort({ createdAt: -1 }).limit(100))
  }))
  app.post('/api/uploads', auth, unless('upload'), wrap(async (req, res) => {
    const { url, thumb, name } = req.body
    const [w, h] = [Number(req.body.w), Number(req.body.h)]
    if (!isImage(url, 4000000) || !(w > 0 && w <= 8000) || !(h > 0 && h <= 8000)) return fail(res, 400, 'වැරදි දත්ත.')
    if ((await Upload.countDocuments({ owner: req.user._id })) >= 60) return fail(res, 400, 'Uploads 60ක් පිරිලා. පරණ ඒවා මකන්න.')
    const u = await Upload.create({ owner: req.user._id, name: str(name).slice(0, 120), url: await pack(url), thumb: thumbOf(thumb), w, h })
    log(req.user, 'upload')
    res.status(201).json({ _id: u._id, name: u.name, thumb: u.thumb, w, h })
  }))
  app.get('/api/uploads/:id', auth, wrap(async (req, res) => {
    const u = await Upload.findOne(mine(req))
    return u ? res.json({ url: await unpack(u.url), w: u.w, h: u.h }) : fail(res, 404, 'හමු නොවුණි.')
  }))
  app.delete('/api/uploads/:id', auth, wrap(async (req, res) => {
    const r = await Upload.deleteOne(mine(req))
    return r.deletedCount ? res.json({ ok: true }) : fail(res, 404, 'හමු නොවුණි.')
  }))

  bankRoutes(app, { auth, wrap, fail, log, isPro, isImage })

  // AI pictures
  const aiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 6, keyGenerator: (req) => req.user.id, standardHeaders: true, legacyHeaders: false, message: { error: 'ටිකක් ඉඳලා ආයෙත් බලන්න.' } })
  app.post('/api/ai/image', auth, unless('ai'), aiLimiter, wrap(async (req, res) => {
    if (!makeImage) return fail(res, 503, 'AI tool එක තවම on කරලා නැහැ. Site එකේ admin API key එකක් දාන්න ඕන.')
    const prompt = str(req.body.prompt).trim()
    const { image, ratio, noText } = req.body
    if (prompt.length < 3 || prompt.length > 1500 || !RATIOS.includes(ratio) || (image && !isImage(image, 4000000))) return fail(res, 400, 'වැරදි දත්ත.')
    // Counted before the call so parallel requests cannot go over, and given back if nothing comes out.
    const month = monthKey()
    await User.updateOne({ _id: req.user._id, 'ai.month': { $ne: month } }, { ai: { month, count: 0 } })
    const r = await User.updateOne({ _id: req.user._id, 'ai.month': month, 'ai.count': { $lt: aiLimit(req.user) } }, { $inc: { 'ai.count': 1 } })
    if (r.modifiedCount !== 1) return fail(res, 402, 'මේ මාසයේ AI පින්තූර ගණන ඉවරයි.')
    let url = null; let why
    try { url = await makeImage({ prompt, image: image || '', ratio, noText: noText !== false }) } catch (e) { why = e; console.error('AI image:', e.message) }
    if (url) { log(req.user, 'ai', ratio); return res.json({ url }) }
    await User.updateOne({ _id: req.user._id, 'ai.month': month }, { $inc: { 'ai.count': -1 } })
    if (why?.provider === 429) return fail(res, 429, 'AI එක දැන් කාර්යබහුලයි. ටිකකින් ආයෙත් බලන්න.')
    return fail(res, 502, why ? 'AI එකට සම්බන්ධ වෙන්න බැරි වුණා.' : 'AI එකට මේ පින්තූරය හදන්න බැරි වුණා. වෙන විදිහකට ලියලා බලන්න.')
  }))

  // Takes one download from the monthly free quota in a single atomic update.
  async function consume(user) {
    if (isPro(user)) return true
    const month = monthKey()
    await User.updateOne({ _id: user._id, 'usage.month': { $ne: month } }, { usage: { month, count: 0 } })
    const r = await User.updateOne({ _id: user._id, 'usage.month': month, 'usage.count': { $lt: limit() } }, { $inc: { 'usage.count': 1 } })
    return r.modifiedCount === 1
  }
  const limitMessage = 'මේ මාසයේ නොමිලේ downloads ඉවරයි. Pro plan එක ගන්න.'

  app.post('/api/exports', auth, unless('download'), wrap(async (req, res) => {
    if (/marking scheme/i.test(str(req.body?.kind)) && !isPro(req.user)) return fail(res, 402, 'Marking scheme download එක Pro plan එකට අයිති දෙයක්.')
    if (!(await consume(req.user))) return fail(res, 402, limitMessage)
    log(req.user, 'download', str(req.body?.kind).slice(0, 40))
    res.json({ ok: true })
  }))

  app.get('/api/docs/:id/docx', auth, unless('download'), wrap(async (req, res) => {
    const doc = await Doc.findOne(mine(req))
    if (!doc || doc.type !== 'paper') return fail(res, 404, 'හමු නොවුණි.')
    if (!isPro(req.user)) return fail(res, 402, 'Word download එක Pro plan එකට අයිති දෙයක්.')
    const scheme = req.query.part === 'scheme'
    const buffer = await paperToDocx(await unpack(doc.data), scheme, str(req.query.size)) // build first so a failure costs nothing
    if (!(await consume(req.user))) return fail(res, 402, limitMessage)
    log(req.user, 'download', scheme ? 'Word marking scheme' : 'Word')
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': 'attachment; filename="paper.docx"',
    }).send(buffer)
  }))

  app.use('/api', (req, res) => fail(res, 404, 'Not found'))

  const dist = path.join(here, '../client/dist')
  // Built files carry a hash in their name, so a browser may keep them for good. The page itself is always asked for.
  app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }))
  app.use('/photos', express.static(path.join(dist, 'photos'), { maxAge: '30d' })) // the ready-made photos of the design editor
  if (fs.existsSync(dist)) app.use(express.static(dist, { setHeaders: (res, file) => file.endsWith('.html') && res.set('Cache-Control', 'no-cache') }))

  app.use((err, req, res, next) => {
    if (err.type === 'entity.too.large') return fail(res, 413, 'File එක ලොකු වැඩියි. කුඩා photo එකක් දාන්න.')
    if (err.status >= 400 && err.status < 500) return fail(res, err.status, 'වැරදි request එකක්.')
    console.error(err)
    fail(res, 500, 'Server error')
  })
  return app
}
