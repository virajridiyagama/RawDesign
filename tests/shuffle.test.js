import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizePaper, schemeRows } from '../shared/paper.js'
import { abPapers, shuffledPaper } from '../shared/shuffle.js'

// The same numbers every time.
const dice = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
const mcq = (text, options, correct, more) => ({ id: text, text, options, correct, ...more })
const paperOf = (questions, more) => normalizePaper({ settings: { lang: 'en' }, sections: [{ id: 's', type: 'mcq', title: '', questions, ...more }] })
const MANY = Array.from({ length: 12 }, (_, i) => mcq(`Item ${'abcdefghijkl'[i]}`, [`w${i}`, `x${i}`, `y${i}`, `z${i}`], (i % 4) + 1))

test('paper B has the same questions and the same right answers, in another order', () => {
  const paper = paperOf(MANY)
  for (let seed = 1; seed < 60; seed++) {
    const { paper: b, fixed, still } = shuffledPaper(paper, dice(seed))
    const right = (p) => p.sections[0].questions.map((q) => `${q.text}=${q.options[q.correct - 1]}`)
    assert.deepEqual([...right(b)].sort(), [...right(paper)].sort())
    assert.notDeepEqual(right(b), right(paper))
    b.sections[0].questions.forEach((q) => { const old = MANY.find((x) => x.id === q.id); assert.notDeepEqual(q.options, old.options); assert.deepEqual([...q.options].sort(), [...old.options].sort()) })
    assert.deepEqual([fixed, still], [[], []])
    // The marking scheme lists the answers in the new order.
    const grid = schemeRows(b).find((r) => r.k === 'grid').cells
    assert.deepEqual(grid, b.sections[0].questions.map((q, i) => [i + 1, q.correct]))
  }
  assert.deepEqual(paper.sections[0].questions.map((q) => q.id), MANY.map((q) => q.id))
})

test('"all of the above" and its kind stay last', () => {
  for (const last of ['ඉහත සියල්ල', 'ඉහත සඳහන් සියල්ලම නිවැරදියි', 'මේ කිසිවක් නොවේ', 'කිසිවක් නැත', 'ඉහත එකක්වත් නොවේ', 'All of the above', 'None of these', 'none', 'All are correct']) for (let seed = 1; seed < 12; seed++) {
    const { paper: b, fixed } = shuffledPaper(paperOf([mcq('q', ['a', 'b', 'c', last], 4)]), dice(seed))
    const [q] = b.sections[0].questions
    assert.deepEqual([q.options[3], q.correct, fixed], [last, 4, []], last)
  }
  const both = shuffledPaper(paperOf([mcq('q', ['a', 'b', 'c', 'All of the above', 'None of the above'], 1)]), dice(3)).paper.sections[0].questions[0]
  assert.deepEqual(both.options.slice(3), ['All of the above', 'None of the above'])
  assert.equal(both.options[both.correct - 1], 'a')
})

test('options that name other options are left as they are', () => {
  for (const options of [['a', 'b', 'c', '(1) සහ (2) පමණි'], ['a', 'b', 'Both A and B'], ['a', 'b', 'ඉහත දෙකම'], ['a', 'b', 'c', 'Both of the above'], ['a', 'b', '1 සහ 2']]) {
    const { paper, fixed } = shuffledPaper(paperOf([mcq('q', options, 2)]), dice(5))
    assert.deepEqual([paper.sections[0].questions[0].options, paper.sections[0].questions[0].correct, fixed], [options, 2, ['q']])
  }
  assert.deepEqual(shuffledPaper(paperOf([mcq('q', ['a', 'b', 'c'], 2, { ans: '(1) is wrong because…' })]), dice(5)).fixed, ['q'])
  // A and B are statements in the question here, not options.
  assert.deepEqual(shuffledPaper(paperOf([mcq('Which?', ['A only', 'B only', 'A and B'], 2, { statements: ['x', 'y'] })]), dice(5)).fixed, [])
})

test('questions that belong together stay together, and numbered references stop the mixing', () => {
  for (let seed = 1; seed < 30; seed++) {
    const ids = shuffledPaper(paperOf([...MANY.slice(0, 5), mcq('Of the above question, why?', ['p', 'q'], 1), mcq('ඉහත රූපයේ X කුමක්ද?', ['r', 's'], 1), ...MANY.slice(5)].map((q, i) => (i === 4 ? { ...q, image: { asset: 'pic' } } : q))), dice(seed)).paper.sections[0].questions.map((q) => q.id)
    const at = ids.indexOf(MANY[4].id)
    assert.deepEqual(ids.slice(at, at + 3), [MANY[4].id, 'Of the above question, why?', 'ඉහත රූපයේ X කුමක්ද?'])
  }
  for (const text of ['Questions 2 and 3 are about this passage', 'ප්‍රශ්න අංක 2 බලන්න', '1 සිට 5 දක්වා ප්‍රශ්න']) {
    const { paper, still } = shuffledPaper(paperOf([...MANY, mcq(text, ['a', 'b'], 1)]), dice(2))
    assert.deepEqual([paper.sections[0].questions.map((q) => q.id), still], [[...MANY.map((q) => q.id), text], ['s']])
  }
})

test('pictures, page breaks, missing answers and other parts', () => {
  const paper = normalizePaper({ sections: [{ id: 's', type: 'mcq', questions: [mcq('a', ['', '', 'x'], 1, { optionImages: ['one', 'two', null] }), { ...mcq('b', ['1', '2'], undefined), newPage: true }, mcq('c', ['3', '4'], 2)] }, { id: 't', type: 'structured', questions: [{ id: 'p', text: 'p', parts: [] }, { id: 'r', text: 'r', parts: [] }] }] })
  for (let seed = 1; seed < 30; seed++) {
    const { sections: [s, t] } = shuffledPaper(paper, dice(seed)).paper
    const a = s.questions.find((q) => q.id === 'a')
    assert.equal(a.optionImages[a.correct - 1], 'one')
    assert.equal(s.questions.find((q) => q.id === 'b').correct, null)
    assert.deepEqual(s.questions.map((q) => Boolean(q.newPage)), [false, true, false])
    assert.deepEqual(t, paper.sections[1])
  }
})

test('the two papers are marked A and B', () => {
  const { a, b } = abPapers({ ...paperOf(MANY), header: { exam: 'First Term' } }, 'Science 10', dice(1))
  assert.deepEqual([a.header.exam, b.data.header.exam, b.title], ['First Term – Paper A', 'First Term – Paper B', 'Science 10 – Paper B'])
  // Made again from paper A.
  assert.equal(abPapers(a, '', dice(2)).b.data.header.exam, 'First Term – Paper B')
  assert.equal(abPapers(paperOf(MANY), '', dice(2)).a.header.exam, 'Paper A')
})
