import assert from 'node:assert/strict'
import test from 'node:test'
import { newPaper, nextNumber, nextPaper, normalizePaper, paperProblems, withMine } from '../shared/paper.js'

const mcq = (text, options, correct) => ({ id: text, text, options, correct })
const paper = (questions, header = { school: 'S', subject: 'M' }) => normalizePaper({ ...newPaper(), header, sections: [{ id: 's', type: 'mcq', title: '', questions }] })

test('the last check finds what a student would trip over', () => {
  assert.deepEqual(paperProblems(paper([mcq('a', ['1', '2'], 1)])), [])
  const found = paperProblems(paper([mcq('', ['', '']), mcq('b', ['1', '']), mcq('c [DIAGRAM: x]', ['1', '1'], 1), mcq('d', ['1', '2'], 1), mcq('d', ['1', '2'], 1)], { school: 'S' }))
  assert.deepEqual(found.map((x) => [x.k, x.n || '']), [['subject', ''], ['empty', '1'], ['option', '2'], ['answer', '2'], ['same', '3'], ['diagram', '3'], ['twice', '5']])
})

test('the next paper keeps the layout, moves the number on and drops the old questions and answers', () => {
  assert.deepEqual(['Unit Test 09', 'පත්‍රය 5', '2026', 'Paper 1 - 2026', ''].map(nextNumber), ['Unit Test 10', 'පත්‍රය 6', '2026', 'Paper 1 - 2026', ''])
  const old = paper([{ ...mcq('q', ['a', 'b'], 2), ans: 'why', points: [{ id: 'x', text: 'p', marks: '1' }], marks: '2' }, mcq('r', ['a', 'b'], 1)], { school: 'S', exam: 'Test 05' })
  const { title, data } = nextPaper(old, 'Science 05')
  assert.deepEqual([title, data.header.exam, data.header.school], ['Science 06', 'Test 06', 'S'])
  assert.deepEqual(data.sections[0].questions.map((q) => [q.text, q.options, q.correct, q.ans, q.points, q.marks]), Array(2).fill(['', ['', ''], null, '', [], '2']))
})

test('saved details go on a new paper without covering what it already says', () => {
  const mine = { school: 'Mine', subject: 'Maths', grade: '', look: { style: 'modern' } }
  const p = { ...newPaper(), header: { ...newPaper().header, subject: 'Science' } }
  assert.deepEqual([withMine(p, mine, true).header.school, withMine(p, mine, true).header.subject, withMine(p, mine, true).settings.style], ['Mine', 'Science', 'modern'])
  assert.equal(withMine(p, mine).settings.style, 'exam')
  assert.equal(withMine(p, null), p)
})
