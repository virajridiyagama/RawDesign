import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createApp } from '../server/app.js'
import { paperToDocx } from '../server/docx.js'
import { addFromBank, bankItems, isAnswered, marksClash, newPaper, newPart, newQuestion, newSection, normalizePaper, parseQuestions, schemeRows } from '../shared/paper.js'
import { installFakeDb } from './fake-db.js'

const db = installFakeDb()
let server, base
before(async () => { server = createApp({ jwtSecret: 'x'.repeat(32) }).listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}/api` })
after(() => server.close())
const call = async (path, token, method = 'GET', body) => {
  const res = await fetch(base + path, { method, headers: { ...(token && { Authorization: 'Bearer ' + token }), ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) })
  return { status: res.status, body: res.headers.get('content-type')?.includes('json') ? await res.json() : Buffer.from(await res.arrayBuffer()) }
}
const join = async (email) => (await call('/auth/register', '', 'POST', { name: 'T', email, password: 'password123' })).body.token
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

function sample() {
  const p = newPaper()
  p.header = { ...p.header, subject: 'විද්‍යාව', grade: '10 ශ්‍රේණිය' }
  const q = (text, more) => ({ ...newQuestion('mcq', 4), text, ...more })
  p.sections = [
    { ...newSection('mcq'), each: 2, questions: [q('ජලයේ සූත්‍රය?', { options: ['a', 'b', 'c', 'd'], correct: 3, image: { asset: 'pic1', w: 30 } }), q('දෙවැන්න', { ans: 'හේතුව මෙයයි' })] },
    { ...newSection('structured'), questions: [{ ...newQuestion('structured'), text: 'ප්‍රධාන', marks: '10', aim: 'දැනුම', outcomes: 'එක\nදෙක', parts: [{ ...newPart(), text: 'අ', marks: '4', ans: 'පිළිතුර අ' }, { ...newPart(), text: 'ආ', marks: '5' }] }] },
    { ...newSection('short'), passage: 'ඡේදය', questions: [{ ...newQuestion('short'), text: 'කවුද?', points: [{ text: 'කරුණු', marks: '8-7' }] }] },
  ]
  p.assets = { pic1: { url: PNG, w: 1, h: 1 }, other: { url: PNG, w: 1, h: 1 } }
  return p
}

test('the marking scheme follows the paper', async () => {
  const p = normalizePaper(sample())
  const rows = schemeRows(p)
  assert.deepEqual(rows.find((r) => r.k === 'grid').cells, [[1, 3], [2, '']])
  assert.match(rows.find((r) => r.k === 'each').text, /2 × 2 = 4/)
  assert.ok(rows.some((r) => r.k === 'ask' && r.label === '2.' && r.ans === 'හේතුව මෙයයි'))
  assert.deepEqual(rows.filter((r) => r.k === 'point').map((r) => r.marks), ['8-7'])
  assert.ok(!schemeRows({ ...p, scheme: { ...p.scheme, questions: false } }).some((r) => r.text === 'ප්‍රධාන'))
  assert.deepEqual(marksClash(p.sections[1].questions[0], 'structured'), [10, 9])
  assert.equal(isAnswered(p.sections[1].questions[0], 'structured'), false, 'one part has no answer')
  const file = await paperToDocx(p, true)
  assert.equal(file.subarray(0, 2).toString(), 'PK')
})

test('answers are read from pasted questions', () => {
  const [a, b] = parseQuestions('1. පළමු\n(1) අ (2) ආ\nපිළිතුර: 2\n2. second\n(1) x (2) y\nAnswer - (1)')
  assert.deepEqual([a.correct, a.options, b.correct], [2, ['අ', 'ආ'], 1])
})

test('questions go to the bank and come back into another paper', async () => {
  const items = bankItems(normalizePaper(sample()))
  assert.deepEqual(items.map((x) => [x.type, x.whole]), [['mcq', false], ['mcq', false], ['structured', false], ['short', true]])
  assert.deepEqual(Object.keys(items[0].assets), ['pic1'], 'only its own picture')

  const a = await join('bank-a@example.com'); const b = await join('bank-b@example.com')
  assert.deepEqual((await call('/questions', a, 'POST', { list: items })).body, { added: 4, skipped: 0, full: false })
  assert.deepEqual((await call('/questions', a, 'POST', { list: items })).body, { added: 0, skipped: 4, full: false })
  const { list } = (await call('/questions', a)).body
  assert.equal(list.find((x) => x.picture).text, 'ජලයේ සූත්‍රය?')
  assert.equal((await call('/questions', b)).body.list.length, 0)
  const ids = list.map((x) => x._id)
  assert.equal((await call('/questions/pick', b, 'POST', { ids })).status, 404, 'only the owner')
  assert.equal((await call('/questions/' + ids[0], b, 'PATCH', { subject: 'x' })).status, 404)
  assert.equal((await call('/questions/' + ids[0], b, 'DELETE')).status, 404)

  const got = (await call('/questions/pick', a, 'POST', { ids })).body
  assert.equal(db.questions[0].used, 1)
  const { paper } = addFromBank(normalizePaper(newPaper()), got)
  assert.deepEqual(paper.sections.map((s) => [s.type, s.questions.length]), [['mcq', 2], ['structured', 1], ['short', 1]], 'the empty first question gives way')
  assert.ok(paper.assets.pic1)
  assert.equal(paper.sections[0].questions[0].correct, 3, 'the answer comes along')

  assert.equal((await call('/questions/' + ids[0], a, 'PATCH', { topic: 'ජලය', level: 'easy' })).status, 200)
  assert.equal((await call('/questions/' + ids[0], a, 'DELETE')).status, 200)
  assert.equal((await call('/questions', a, 'POST', { list: [{ type: 'nope', data: {} }] })).status, 400)
  assert.equal((await call('/questions', a, 'POST', { list: [{ type: 'mcq', data: { text: 'x' }, assets: { z: { url: 'http://evil.example/x.png', w: 1, h: 1 } } }] })).status, 400)
})

test('a free bank holds 50, and downloading a scheme needs Pro', async () => {
  const t = await join('bank-c@example.com')
  const many = Array.from({ length: 60 }, (_, i) => ({ type: 'short', data: { text: 'ප්‍රශ්න ' + i } }))
  assert.deepEqual((await call('/questions', t, 'POST', { list: many })).body, { added: 50, skipped: 0, full: true })
  assert.equal((await call('/questions', t, 'POST', { list: [{ type: 'short', data: { text: 'තව එකක්' } }] })).status, 402)
  assert.equal((await call('/exports', t, 'POST', { kind: 'PDF marking scheme' })).status, 402)
  assert.equal((await call('/exports', t, 'POST', { kind: 'PDF paper' })).status, 200)
})
