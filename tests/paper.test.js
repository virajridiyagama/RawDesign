import assert from 'node:assert/strict'
import { test } from 'node:test'
import { paperToDocx } from '../server/docx.js'
import { newPaper, newSection, normalizePaper, optionColumns, parseQuestions, startNumbers } from '../shared/paper.js'
import { inMath, parseRich, plain } from '../shared/rich.js'

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

test('math markup', () => {
  assert.deepEqual(parseRich('බලය $5 N$ වේ'), [{ t: 'text', v: 'බලය ' }, { t: 'text', v: '5 N' }, { t: 'text', v: ' වේ' }])
  assert.deepEqual(parseRich('$x^2$'), [{ t: 'text', v: 'x', i: true }, { t: 'sup', c: [{ t: 'text', v: '2' }] }])
  assert.equal(parseRich('$\\frac{2}{5}MR^2$')[0].t, 'frac')
  assert.equal(plain(parseRich('$\\sqrt{\\frac{GM}{R}}$')), '√GM/R')
  assert.equal(plain(parseRich('$10 m s^{-2}$')), '10 m s−2')
  assert.equal(plain(parseRich('ගාන $5 සහ තව')), 'ගාන $5 සහ තව')
  for (const bad of ['$^$', '$\\frac{1$', '$\\$', '$x_$', '$"abc$', '$}{$']) assert.doesNotThrow(() => parseRich(bad), bad)
  assert.equal(inMath('a $x', 4), true)
  assert.equal(inMath('a $x$ b', 7), false)
})

test('pasted questions', () => {
  const q = parseQuestions('1. පළමු ප්‍රශ්නය\nදෙවන පේළිය\n(1) එක (2) දෙක\n(3) තුන\n2) Second?\n(1) yes\n(2) no')
  assert.equal(q.length, 2)
  assert.deepEqual(q[0].options, ['එක', 'දෙක', 'තුන'])
  assert.equal(q[0].text, 'පළමු ප්‍රශ්නය\nදෙවන පේළිය')
  assert.deepEqual(q[1].options, ['yes', 'no'])
})

test('older papers keep their look and numbering', () => {
  const old = normalizePaper({ header: { school: 'A' }, sections: [{ id: '1', type: 'tf', title: '', questions: [{ id: 'a', text: '' }] }, { id: '2', type: 'tf', title: '', questions: [] }] })
  assert.equal(old.settings.style, 'classic')
  assert.deepEqual(startNumbers(old), [1, 1])
  assert.deepEqual(normalizePaper(null).sections, [])
})

test('answers share a line only when they fit', () => {
  assert.equal(optionColumns({ options: ['1 N', '2 N', '3 N', '4 N', '5 N'] }, 80), 5)
  assert.equal(optionColumns({ options: Array(5).fill('x'.repeat(60)) }, 80), 1)
})

for (const style of ['exam', 'classic', 'modern', 'simple']) {
  test(`Word file: ${style}`, async () => {
    const p = newPaper({ style, cols: style === 'modern' ? 2 : 1, key: true, name: true })
    p.assets = { a: { url: PNG, w: 1, h: 1 }, bad: { url: 'javascript:1', w: 1, h: 1 } }
    p.instructions = ['සියලුම ප්‍රශ්න $g = 10 m s^{-2}$']
    p.sections = ['mcq', 'structured', 'essay', 'short', 'blank', 'tf', 'match'].map((t) => newSection(t))
    Object.assign(p.sections[0].questions[0], { text: '$\\frac{1}{2}$ සහ $\\sqrt{3}$', statements: ['A', 'B'], image: { asset: 'a', w: 30 }, optionImages: ['a', 'bad', null], correct: 2 })
    p.sections[1].questions[0].parts[0].subs = [{ id: 's', text: 'x', lines: 3 }]
    p.sections[1].questions[0].image = { asset: 'bad' }
    const file = await paperToDocx(p)
    assert.equal(file.subarray(0, 2).toString(), 'PK')
  })
}
