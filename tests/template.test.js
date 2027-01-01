import assert from 'node:assert/strict'
import { test } from 'node:test'
import { paperToDocx } from '../server/docx.js'
import { fillHead, newPaper, normalizePaper, ownHeader, toTemplate } from '../shared/paper.js'

test('a heading made of boxes fills itself in, reaches Word, and a template keeps the layout only', async () => {
  const p = ownHeader({ ...newPaper(), header: { ...newPaper().header, school: 'My class', subject: 'Maths' } })
  assert.equal(fillHead('{subject} {paperNo}', p).trim(), 'Maths')
  assert.equal(fillHead('Time : {time}', p), '') // nothing typed yet, so the label is not printed alone
  assert.equal(fillHead('{time}', p, { names: { time: 'Time' } }), '‹Time›')
  assert.equal(fillHead('{nope} {page} / {pages}', p, { page: 2, pages: 5 }), '{nope} 2 / 5')
  const n = normalizePaper({ ...p, settings: { ...p.settings, room: 99999, pad: 'x' }, decor: [...p.decor, { kind: 'table', rows: 99, cols: 0, cells: 'x', fill: 'red' }, { kind: 'zzz' }], sections: [{ type: 'mcq', box: { w: 5, x: 500, gap: -4 }, questions: [] }] })
  assert.deepEqual([n.settings.room, n.settings.pad, n.decor.at(-1).rows, n.decor.at(-1).cols, n.decor.at(-1).fill, n.decor.length], [900, 58, 30, 1, '', p.decor.length + 1])
  assert.deepEqual(n.sections[0].box, { w: 25, x: 75, gap: 0 })
  p.sections[0].questions = [{ id: 'a', text: 'secret', options: ['1', '2'], correct: 1 }]; p.sections[0].box = { w: 50, x: 10, gap: 20 }
  const t = toTemplate(p, false)
  assert.ok(!JSON.stringify(t).includes('secret'))
  assert.deepEqual([t.sections[0].box.w, t.decor.length, t.header.school], [50, p.decor.length, 'My class'])
  assert.equal(toTemplate(p, true).sections[0].questions[0].text, 'secret')
  assert.ok((await paperToDocx(p)).length > 3000)
})

test('structure of each question survives when a paper is emptied', () => {
  const part = (n) => Array.from({ length: n }, (_, i) => ({ id: 'p' + i, text: 't', lines: 2, subs: [] }))
  const p = { ...newPaper(), sections: [{ id: 's', type: 'structured', title: '', questions: [{ id: 'a', text: 'x', newPage: true, parts: part(3) }, { id: 'b', text: 'y', parts: part(1) }] }] }
  assert.deepEqual(toTemplate(p, false).sections[0].questions.map((q) => [q.parts.length, Boolean(q.newPage)]), [[3, true], [1, false]])
})
