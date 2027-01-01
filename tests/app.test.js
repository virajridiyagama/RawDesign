import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createApp } from '../server/app.js'
import { cleanUploads } from '../server/cleanup.js'
import { Upload } from '../server/models.js'
import { convertLastWord, singlishToSinhala } from '../shared/singlish.js'
import { newPaper, newSection, shuffledAnswers } from '../shared/paper.js'
import { installFakeDb } from './fake-db.js'

const db = installFakeDb()
let server, base
before(async () => {
  server = createApp({ jwtSecret: 'x'.repeat(32), freeLimit: 2 }).listen(0)
  await new Promise((r) => server.once('listening', r))
  base = `http://127.0.0.1:${server.address().port}/api`
})
after(() => server.close())

const call = async (path, { method = 'GET', token, body } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { ...(token && { Authorization: 'Bearer ' + token }), ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  })
  const isJson = res.headers.get('content-type')?.includes('json')
  return { status: res.status, body: isJson ? await res.json() : Buffer.from(await res.arrayBuffer()) }
}
const register = async (email) => (await call('/auth/register', { method: 'POST', body: { name: 'T', email, password: 'password123' } })).body

test('singlish typing', () => {
  const cases = {
    amma: 'අම්ම', ammaa: 'අම්මා', paasala: 'පාසල', lankaa: 'ලංකා', sinhala: 'සිංහල', gedhara: 'ගෙදර',
    prashna: 'ප්‍රශ්න', vidhyaalaya: 'විද්‍යාලය', shrii: 'ශ්‍රී', kRuthi: 'කෘති', 'mama yanavaa.': 'මම යනවා.',
  }
  for (const [latin, sinhala] of Object.entries(cases)) assert.equal(singlishToSinhala(latin), sinhala, latin)
  assert.deepEqual(convertLastWord('මගේ amma', 8), { text: 'මගේ අම්ම', caret: 8 })
  assert.equal(convertLastWord('123 ', 4), null)
})

test('matching answers are mixed but none are lost', () => {
  const q = ['a', 'b', 'c', 'd'].map((answer) => ({ answer }))
  assert.notDeepEqual(shuffledAnswers(q), ['a', 'b', 'c', 'd'])
  assert.deepEqual([...shuffledAnswers(q)].sort(), ['a', 'b', 'c', 'd'])
})

test('accounts, ownership, quota, Word export and Pro', async () => {
  const a = await register('a@example.com')
  const b = await register('b@example.com')
  assert.equal((await call('/auth/register', { method: 'POST', body: { name: 'T', email: 'A@example.com', password: 'password123' } })).status, 409)
  assert.equal((await call('/auth/login', { method: 'POST', body: { email: 'a@example.com', password: 'wrongpass' } })).status, 401)
  assert.equal((await call('/docs')).status, 401)

  const data = newPaper()
  data.sections.push(newSection('tf'), newSection('match'), newSection('short'), newSection('blank'))
  data.header.school = 'පාසල'
  const made = await call('/docs', { method: 'POST', token: a.token, body: { type: 'paper', title: 't', data } })
  assert.equal(made.status, 201)
  const id = made.body._id

  for (const [method, path] of [['GET', `/docs/${id}`], ['GET', `/docs/${id}/docx`], ['DELETE', `/docs/${id}`]]) {
    assert.equal((await call(path, { method, token: b.token })).status, 404, `${method} by another user`)
  }
  assert.equal((await call(`/docs/${id}/docx`, { token: a.token })).status, 402, 'Word needs Pro')
  db.users.find((u) => u.email === 'a@example.com').proUntil = new Date(Date.now() + 86400000)
  const word = await call(`/docs/${id}/docx`, { token: a.token })
  db.users.find((u) => u.email === 'a@example.com').proUntil = null
  assert.equal(word.status, 200)
  assert.equal(word.body.subarray(0, 2).toString(), 'PK')
  // Word made while Pro did not use up a free download, so both are still there.
  for (const want of [200, 200, 402]) assert.equal((await call('/exports', { method: 'POST', token: a.token })).status, want)

  const design = { v: 1, w: 10, h: 10, pages: [], assets: { p: 'x'.repeat(4e6) } }
  const thumb = 'data:image/jpeg;base64,AAAA'
  assert.equal((await call('/docs', { method: 'POST', token: a.token, body: { type: 'design', title: 'd', data: design, thumb } })).status, 201)
  assert.equal((await call('/docs', { method: 'POST', token: a.token, body: { type: 'design', title: 'bad', data: {}, thumb: 'javascript:alert(1)' } })).status, 201)
  assert.equal((await call('/docs', { token: a.token })).body.find((d) => d.title === 'bad').thumb, '')
  assert.equal((await call('/docs', { token: a.token })).body.find((d) => d.title === 'd').thumb, thumb)
  const brand = { colors: ['#12355b'], logo: thumb }
  assert.equal((await call('/brand', { method: 'PUT', token: a.token, body: brand })).status, 402)

  // Pro, blocking and the activity log are what the separate admin panel relies on.
  const row = db.users.find((u) => u.email === 'a@example.com')
  row.proUntil = new Date(Date.now() + 86400000)
  assert.equal((await call('/exports', { method: 'POST', token: a.token })).status, 200)
  assert.equal((await call('/brand', { method: 'PUT', token: a.token, body: brand })).status, 200)
  assert.deepEqual((await call('/brand', { token: a.token })).body, brand)
  assert.equal((await call('/brand', { method: 'PUT', token: a.token, body: { colors: ['red'] } })).status, 400)
  assert.ok(['register', 'save', 'download'].every((x) => db.activity.some((l) => l.action === x && l.email === 'a@example.com')))
  assert.equal((await call('/admin/users', { token: b.token })).status, 404)
  row.blocked = true
  assert.equal((await call('/docs', { token: a.token })).status, 401)
  assert.equal((await call('/auth/login', { method: 'POST', body: { email: 'a@example.com', password: 'password123' } })).status, 403)
})

test('requests are noted, and switched-off features and maintenance refuse', async () => {
  const c = await register('c@example.com')
  await call('/auth/login', { method: 'POST', body: { email: 'c@example.com', password: 'wrongpass' } })
  await new Promise((r) => setTimeout(r, 50))
  const failed = db.requests.find((r) => r.status === 401 && r.email === 'c@example.com')
  assert.deepEqual([failed.category, failed.path, Boolean(failed.error)], ['Account', '/api/auth/login', true])
  assert.ok(!JSON.stringify(db.requests).includes('wrongpass'), 'nothing that was sent is kept')

  // Settings are cached, so a fresh app reads the new ones at once.
  db.settings.push({ id: 'site', off: { register: true, download: true }, announcement: 'hi', annUntil: new Date(Date.now() - 1000) })
  const other = createApp({ jwtSecret: 'x'.repeat(32) }).listen(0)
  await new Promise((r) => other.once('listening', r))
  const main = base
  base = `http://127.0.0.1:${other.address().port}/api`
  try {
    assert.equal((await call('/auth/register', { method: 'POST', body: { name: 'T', email: 'd@example.com', password: 'password123' } })).status, 503)
    assert.equal((await call('/exports', { method: 'POST', token: c.token, body: {} })).status, 503)
    assert.equal((await call('/public')).body.announcement, '', 'an announcement past its date is hidden')
  } finally { base = main; other.close(); db.settings.length = 0 }
})

test('work can be renamed and put in a folder by its owner only', async () => {
  const me = await register('f@example.com'); const other = await register('g@example.com')
  const made = (await call('/docs', { method: 'POST', token: me.token, body: { type: 'paper', title: 'a', data: newPaper() } })).body
  assert.equal((await call('/docs/' + made._id, { method: 'PATCH', token: other.token, body: { folder: 'x' } })).status, 404)
  assert.equal((await call('/docs/' + made._id, { method: 'PATCH', token: me.token, body: {} })).status, 400)
  const r = await call('/docs/' + made._id, { method: 'PATCH', token: me.token, body: { title: 'New', folder: 'Grade 10', owner: 'x' } })
  assert.deepEqual([r.body.title, r.body.folder], ['New', 'Grade 10'])
  assert.equal((await call('/docs/' + made._id, { token: me.token })).body.title, 'New')
})

test('a new phone number gets one Pro trial', async () => {
  const join = (email, phone) => call('/auth/register', { method: 'POST', body: { name: 'T', email, phone, password: 'password123' } })
  const first = (await join('t1@example.com', '+94 77 123 4567')).body
  assert.equal(first.user.pro, true)
  assert.equal(first.user.trial, 7)
  assert.equal(first.user.proUntil ?? null, null, 'a trial is not paid time')
  assert.equal(first.user.ai.limit, 3)
  const again = (await join('t2@example.com', '077-1234567')).body
  assert.deepEqual([again.user.pro, again.user.trial, again.user.ai.limit], [false, 0, 0])
  assert.equal((await join('t3@example.com', '12345')).status, 400)
  db.users.find((u) => u.email === 't1@example.com').trialUntil = new Date(Date.now() - 1000)
  const later = (await call('/me', { token: first.token })).body
  assert.deepEqual([later.pro, later.trial], [false, 0])
})

test('old library pictures go only when switched on, and after the notice', async () => {
  const day = 86400000
  const old = await Upload.create({ owner: 'x', url: 'u', createdAt: new Date(Date.now() - 40 * day) })
  const fresh = await Upload.create({ owner: 'x', url: 'u', createdAt: new Date() })
  const has = (r) => db.uploads.some((u) => u.id === r.id)
  db.settings.length = 0
  assert.equal(await cleanUploads(), 0)
  db.settings.push({ id: 'site', uploadDays: 30, uploadSince: new Date(Date.now() - 2 * day) })
  assert.equal(await cleanUploads(), 0, 'still inside the week of notice')
  db.settings[0].uploadSince = new Date(Date.now() - 8 * day)
  assert.equal(await cleanUploads(), 1)
  assert.deepEqual([has(old), has(fresh)], [false, true])
  db.settings.length = 0
})

test('changing the password ends older sign-ins, and guessing locks the account', async () => {
  const me = (await call('/auth/register', { method: 'POST', body: { name: 'T', email: 'pw@example.com', password: 'password123' } })).body
  await new Promise((r) => setTimeout(r, 1100)) // sign-in times are counted in seconds
  assert.equal((await call('/auth/password', { method: 'POST', token: me.token, body: { current: 'nope', next: 'password456' } })).status, 400)
  const changed = await call('/auth/password', { method: 'POST', token: me.token, body: { current: 'password123', next: 'password456' } })
  assert.equal(changed.status, 200)
  assert.equal((await call('/me', { token: me.token })).status, 401)
  assert.equal((await call('/me', { token: changed.body.token })).status, 200)
  const login = (password) => call('/auth/login', { method: 'POST', body: { email: 'pw@example.com', password } })
  for (let i = 0; i < 8; i++) assert.equal((await login('wrong-password')).status, 401)
  assert.equal((await login('password456')).status, 429)
})
