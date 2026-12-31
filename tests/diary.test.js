import test from 'node:test'
import assert from 'node:assert/strict'
import { CALENDAR, countOf, fillText, isDate, monday, monthColumns, sheetsOf, times, wordsFor, yearOf } from '../shared/diary.js'
import { pdfOf } from '../shared/pdf.js'
import { cartoon } from '../client/src/studio/cartoon.js'

test('a year has the right days, weeks and months', () => {
  assert.equal(yearOf('day', 2027, 'si').n, 365)
  assert.equal(yearOf('day', 2028, 'si').n, 366)
  assert.equal(yearOf('month', 2027, 'si').n, 12)
  for (const y of [2024, 2027, 2028, 2030]) {
    const r = yearOf('week', y, 'en'); const last = wordsFor(r, r.n - 1)
    assert.equal(wordsFor({ ...r, kind: 'day' }, 0).day, 'Monday')
    assert.ok(r.from <= `${y}-01-01` && (last.month === 'December' || Number(last.date) > 24))
    assert.ok(new Date(Date.parse(r.from) + r.n * 7 * 86400000) > new Date(`${y}-12-31`))
  }
})

test('dates are written in the language of the book', () => {
  const si = wordsFor(yearOf('day', 2027, 'si'), 0)
  assert.deepEqual([si.date, si.day, si.month, si.year], ['1', 'සිකුරාදා', 'ජනවාරි', '2027'])
  const en = wordsFor(yearOf('day', 2028, 'en'), 59)
  assert.deepEqual([en.date, en.day, en.month], ['29', 'Tuesday', 'February'])
  assert.equal(wordsFor(yearOf('week', 2027, 'en'), 0).range, '28 December – 3 January 2027')
  assert.equal(wordsFor(yearOf('week', 2027, 'en'), 1).range, '4 – 10 January 2027')
  assert.equal(fillText('{day} {date}: {other} {constructor}', en), 'Tuesday 29: {other} {constructor}')
  for (const c of Object.values(CALENDAR)) assert.deepEqual([c.months.length, c.days.length, c.short.length, c.brief.length], [12, 7, 7, 7])
})

test('a month calendar holds every date once under its own weekday', () => {
  for (let m = 0; m < 12; m++) {
    const cols = monthColumns(2027, m); const n = new Date(Date.UTC(2027, m + 1, 0)).getUTCDate()
    assert.deepEqual(cols.flat().filter(Boolean).map(Number).sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i + 1))
    cols.forEach((c, k) => c.forEach((d) => d && assert.equal((new Date(Date.UTC(2027, m, Number(d))).getUTCDay() + 6) % 7, k)))
  }
})

test('a whole diary comes out in order of date', () => {
  const pages = [{ id: 'cover' }, ...['month', 'week', 'day'].map((kind) => ({ id: kind, repeat: yearOf(kind, 2027, 'en') })), { id: 'notes', repeat: { kind: 'copy', n: 3 } }, { id: 'back' }]
  const out = sheetsOf(pages)
  assert.equal(out.length, countOf(pages)); assert.equal(out.length, 1 + 12 + 53 + 365 + 3 + 1)
  assert.deepEqual(out.slice(0, 7).map((s) => `${s.page.id}${s.i}`), ['cover0', 'month0', 'week0', 'day0', 'day1', 'day2', 'week1'])
  const feb = out.findIndex((s) => s.page.id === 'month' && s.i === 1)
  assert.deepEqual([out[feb - 1].page.id, out[feb - 1].i, out[feb + 1].page.id, out[feb + 1].i], ['day', 30, 'week', 5])
  assert.deepEqual(out.slice(-4).map((s) => s.page.id), ['notes', 'notes', 'notes', 'back'])
  const days = out.filter((s) => s.page.id === 'day').map((s) => s.i)
  assert.deepEqual(days, [...days].sort((a, b) => a - b))
})

test('broken settings never hang or crash', () => {
  assert.equal(times({ n: 1e9 }), 400); assert.equal(times({ n: -4 }), 1); assert.equal(times({ n: 'x' }), 1); assert.equal(times(), 1)
  assert.ok(wordsFor({ kind: 'day', from: 'nonsense', n: 2 }, 1).date)
  assert.ok(isDate('2027-02-28') && !isDate('2027-13-01') && !isDate(''))
  assert.equal(monday('2027-01-01'), '2026-12-28')
})

test('the PDF is well formed, with every page at its exact size', () => {
  const pdf = pdfOf(); const jpeg = new Uint8Array([255, 216, 255, 217])
  const pic = (x) => ({ jpeg, pw: 10, ph: 14, x, y: 0, w: 148, h: 210 })
  pdf.page(148, 210, [pic(0)]); pdf.page(296, 210, [pic(0), pic(148)]); pdf.page(148, 210, [])
  const file = Buffer.concat(pdf.end().map((b) => Buffer.from(b))); const text = file.toString('latin1')
  const start = Number(text.match(/startxref\n(\d+)/)[1]); assert.ok(text.slice(start).startsWith('xref'))
  const at = [...text.slice(start).matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]))
  at.forEach((o, i) => assert.ok(text.slice(o).startsWith(`${i + 1} 0 obj`)))
  assert.deepEqual([...text.matchAll(/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map((m) => [m[1], m[2]].map((v) => Math.round((v * 25.4) / 72))), [[148, 210], [296, 210], [148, 210]])
  for (const m of text.matchAll(/\/Length (\d+) >>\nstream\n/g)) assert.equal(text.slice(m.index + m[0].length + Number(m[1])).slice(0, 10), '\nendstream')
})

test('the cartoon keeps the size and clear parts of a photo, and strength 0 is the photo', () => {
  const w = 48; const h = 32; const data = new Uint8ClampedArray(w * h * 4)
  for (let i = 0; i < w * h; i++) data.set([(i % w) * 5, 120, i % w < 24 ? 40 : 220, i % 7 ? 255 : 0], i * 4)
  for (const kind of ['cartoon', 'comic', 'paint', 'sketch']) {
    const same = cartoon({ width: w, height: h, data: data.slice() }, kind, 0); assert.deepEqual(same.data, data)
    const out = cartoon({ width: w, height: h, data: data.slice() }, kind, 1).data
    assert.notDeepEqual(out, data)
    for (let i = 3; i < out.length; i += 4) assert.equal(out[i], data[i])
  }
})
