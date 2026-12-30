import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { STARTERS, fromStarter } from '../client/src/paper/starters.js'
import { buildRequest, createImageMaker, readImage } from '../server/ai.js'
import { createApp } from '../server/app.js'
import { paperToDocx } from '../server/docx.js'
import { normalizePaper } from '../shared/paper.js'
import { installFakeDb } from './fake-db.js'

const PNG = 'data:image/png;base64,iVBORw0KGgo='
installFakeDb()
let server; let base; let answer = async () => PNG; let seen
before(async () => {
  server = createApp({ jwtSecret: 'x'.repeat(32), aiFree: 2, makeImage: (job) => { seen = job; return answer() } }).listen(0)
  await new Promise((r) => server.once('listening', r))
  base = `http://127.0.0.1:${server.address().port}/api`
})
after(() => server.close())
const call = async (path, token, method = 'GET', body) => {
  const res = await fetch(base + path, { method, headers: { ...(token && { Authorization: 'Bearer ' + token }), 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
  return { status: res.status, body: await res.json() }
}
const register = async (email) => (await call('/auth/register', '', 'POST', { name: 'T', email, password: 'password123' })).body.token

test('uploads belong to one teacher', async () => {
  const [a, b] = [await register('u1@example.com'), await register('u2@example.com')]
  const made = await call('/uploads', a, 'POST', { url: PNG, thumb: PNG, w: 10, h: 10, name: 'logo' })
  assert.equal(made.status, 201)
  assert.equal((await call('/uploads', a)).body.length, 1)
  assert.equal((await call('/uploads', b)).body.length, 0)
  assert.equal((await call('/uploads/' + made.body._id, b)).status, 404)
  assert.equal((await call('/uploads/' + made.body._id, b, 'DELETE')).status, 404)
  assert.equal((await call('/uploads/' + made.body._id, a)).body.url, PNG)
  assert.equal((await call('/uploads', a, 'POST', { url: 'data:image/svg+xml;base64,AAAA', w: 1, h: 1 })).status, 400)
  assert.equal((await call('/uploads')).status, 401)
  assert.equal((await call('/uploads/' + made.body._id, a, 'DELETE')).status, 200)
})

test('AI pictures: monthly limit, and failures are not counted', async () => {
  const t = await register('ai@example.com')
  const job = { prompt: 'a microscope', ratio: '1:1', image: PNG }
  assert.equal((await call('/ai/image', '', 'POST', job)).status, 401)
  assert.equal((await call('/ai/image', t, 'POST', { ...job, ratio: '7:7' })).status, 400)
  answer = async () => { throw new Error('down') }
  assert.equal((await call('/ai/image', t, 'POST', job)).status, 502)
  answer = async () => null
  assert.equal((await call('/ai/image', t, 'POST', job)).status, 502)
  assert.equal((await call('/me', t)).body.ai.used, 0)
  answer = async () => PNG
  assert.equal((await call('/ai/image', t, 'POST', job)).body.url, PNG)
  assert.equal(seen.image, PNG)
  assert.equal((await call('/ai/image', t, 'POST', job)).status, 200)
  const u = await register('ai2@example.com') // a fresh minute-limit, same monthly rule
  await call('/ai/image', u, 'POST', job); await call('/ai/image', u, 'POST', job)
  assert.equal((await call('/ai/image', u, 'POST', job)).status, 402)
})

test('Gemini request and answer', async () => {
  const r = buildRequest({ prompt: 'x', image: 'data:image/webp;base64,QUJD', ratio: '9:16', noText: true, model: 'm' })
  assert.deepEqual(r.input[1], { type: 'image', mime_type: 'image/webp', data: 'QUJD' })
  assert.equal(r.response_format.aspect_ratio, '9:16')
  assert.equal(readImage({ steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: 'ok' }, { type: 'image', mime_type: 'image/jpeg', data: 'QQ==' }] }] }), 'data:image/jpeg;base64,QQ==')
  assert.equal(readImage({ steps: [] }), null)
  assert.equal(readImage(null), null)
  assert.equal(createImageMaker({ key: '' }), null)
  const bad = createImageMaker({ key: 'secret', fetcher: async () => new Response('{"error":{"message":"quota"}}', { status: 429 }) })
  await assert.rejects(bad({ prompt: 'x', ratio: '1:1' }), (e) => e.provider === 429 && !e.message.includes('secret'))
})

test('every paper template, with examples and emptied for a subject, exports to Word', async () => {
  for (const s of STARTERS) {
    for (const subject of [undefined, ['විෂය', 'Subject']]) {
      const data = JSON.parse(JSON.stringify(fromStarter(s, 'si', { grade: 5, subject })))
      assert.ok((await paperToDocx(data)).length > 3000, s.key)
      if (subject) assert.ok(normalizePaper(data).sections.every((x) => x.questions.every((q) => !q.text)), s.key)
    }
  }
  assert.equal(new Set(STARTERS.map((s) => s.key)).size, STARTERS.length)
})
