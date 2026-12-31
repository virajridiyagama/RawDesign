import assert from 'node:assert/strict'
import { test } from 'node:test'
import { STARTERS, fromStarter } from '../client/src/paper/starters.js'
import { paperToDocx } from '../server/docx.js'
import { coverParts, eitherLine, isAnswered, isChoice, nextPaper, normalizePaper, paperProblems, questionLabel, startNumbers, withMine } from '../shared/paper.js'

const TERMS = STARTERS.filter((s) => s.group === 't')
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

test('every term test paper is complete, answered and opens in Word, in both languages', async () => {
  assert.equal(TERMS.length, 7)
  for (const s of TERMS) for (const l of ['si', 'en']) {
    const paper = normalizePaper(fromStarter(s, l))
    assert.deepEqual(paperProblems(paper).filter((x) => x.must), [], s.key + l)
    for (const x of paper.sections) for (const q of x.questions) { assert.ok(isAnswered(q, x.type), s.key + ' ' + q.text); if (isChoice(x.type)) assert.ok(q.correct <= q.options.length) }
    for (const scheme of [false, true]) assert.equal((await paperToDocx(paper, scheme)).subarray(0, 2).toString(), 'PK')
  }
})
