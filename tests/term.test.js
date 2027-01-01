import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FRAMED, STARTERS, fromStarter } from '../client/src/paper/starters.js'
import { paperToDocx } from '../server/docx.js'
import { codeBoxes, coverParts, eitherLine, isAnswered, isChoice, nextPaper, normalizePaper, paperProblems, questionLabel, startNumbers, withMine } from '../shared/paper.js'

const TERMS = STARTERS.filter((s) => ['t', ...FRAMED].includes(s.group))
const names = (paper) => { const at = startNumbers(paper); return paper.sections.map((s, si) => s.questions.map((_, i) => questionLabel(paper, at[si], i, s))) }

test('question numbers follow the chosen form, and a choice shares its number', () => {
  const paper = normalizePaper({ settings: { style: 'term', continuous: true }, sections: [{ type: 'essay', questions: [{}, {}, { or: true }, {}] }, { type: 'essay', questions: [{ or: true }, {}] }] })
  assert.deepEqual(names(paper), [['1.', '2(A)', '2(B)', '3.'], ['4.', '5.']])
  paper.settings.numbers = 'round'
  assert.deepEqual(names(paper), [['(01)', '02(A)', '02(B)', '(03)'], ['(04)', '(05)']])
  paper.settings.numbers = 'two'
  assert.deepEqual(names(paper)[0], ['01.', '02(A)', '02(B)', '03.'])
  paper.settings.lang = 'en'
  assert.equal(eitherLine(paper, 1, 1, paper.sections[0]), 'Answer only one of questions 02(A) or 02(B).')
  assert.equal(eitherLine(paper, 1, 2, paper.sections[0]), '')
})

test('term test papers: with a subject they have the usual questions, also in the next paper', () => {
  const paper = normalizePaper(fromStarter(STARTERS.find((s) => s.key === 'term2'), 'si', { grade: 13, subject: ['රසායන විද්‍යාව', 'Chemistry'] }))
  const wanted = [['01.', '02.', '03.', '04.'], ['05.', '06.', '07.', '08.', '09(A)', '09(B)', '10(A)', '10(B)']]
  assert.deepEqual(names(paper), wanted)
  assert.deepEqual(coverParts(paper).map((p) => p.rows.length), [4, 8])
  assert.equal(paper.header.subject2, 'Chemistry')
  assert.deepEqual(names(normalizePaper(nextPaper(paper, '').data)), wanted)
  assert.equal(withMine(paper, { school: 'X' }).header.school2, '')
})

test('part B on its own goes on from question 5 and page 9, and the code fills three boxes', () => {
  const b = normalizePaper(fromStarter(STARTERS.find((s) => s.key === 'phy2b'), 'si'))
  assert.deepEqual(names(b), [['05.', '06.', '07.', '08.', '09(A)', '09(B)', '10(A)', '10(B)']])
  assert.equal(b.settings.page, 9)
  assert.deepEqual(codeBoxes(b.header.code), ['01', 'S', 'II'])
  assert.deepEqual(codeBoxes('01 E I'), ['01', 'E', 'I'])
  assert.equal(normalizePaper({ settings: { start: 'x', page: -4 } }).settings.start, 1)
  const other = fromStarter(STARTERS.find((s) => s.key === 'phy2b'), 'si', { subject: ['රසායන විද්‍යාව', 'Chemistry'] })
  assert.deepEqual(other.assets, {})
  assert.deepEqual(names(normalizePaper(other)), names(b))
})

test('chemistry and combined maths papers are numbered like the real ones', () => {
  const numbers = (key) => names(normalizePaper(fromStarter(STARTERS.find((s) => s.key === key), 'si')))
  const run = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i).padStart(2, '0') + '.')
  assert.deepEqual(numbers('che2'), [run(1, 4), run(5, 7), run(8, 10)])
  assert.deepEqual(numbers('che2b'), [run(5, 7), run(8, 10)])
  for (const key of ['mat1', 'mat2']) assert.deepEqual(numbers(key), [run(1, 10), run(11, 17)])
  assert.deepEqual(numbers('matb'), [run(11, 17)])
  const empty = fromStarter(STARTERS.find((s) => s.key === 'che1'), 'si', { subject: ['ජීව විද්‍යාව', 'Biology'] })
  assert.deepEqual(empty.sections.map((s) => s.questions.length), [30, 10, 10, 0])
  assert.equal(empty.sections.some((s) => s.periodic), true)
})

test('the marks of the sample A/L questions add up', () => {
  for (const s of STARTERS.filter((x) => FRAMED.includes(x.group))) for (const q of s.make('en').sections.flatMap((x) => x.questions)) {
    if (!q.parts) continue
    const all = q.parts.flatMap((p) => [p, ...(p.subs || [])]).reduce((n, p) => n + Number(p.marks || 0), 0)
    assert.equal(all, Number(q.marks), q.text)
  }
})

test('every term test paper is complete, answered and opens in Word, in both languages', async () => {
  assert.equal(TERMS.length, 19)
  for (const s of TERMS) for (const l of ['si', 'en']) {
    const paper = normalizePaper(fromStarter(s, l))
    assert.deepEqual(paperProblems(paper).filter((x) => x.must), [], s.key + l)
    for (const x of paper.sections) for (const q of x.questions) { assert.ok(isAnswered(q, x.type), s.key + ' ' + q.text); if (isChoice(x.type)) assert.ok(q.correct <= (q.options?.length || 5)) }
    for (const scheme of [false, true]) assert.equal((await paperToDocx(paper, scheme)).subarray(0, 2).toString(), 'PK')
  }
})
