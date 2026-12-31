import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizePaper, paperProblems } from '../shared/paper.js'
import { readPaper } from '../shared/reader.js'
import { changeType, dropQuestion, fillKey, patchQuestion, readKey } from '../shared/preview.js'

const kinds = (sections) => sections.map((s) => [s.type, s.questions.length])
const all = (sections) => sections.flatMap((s) => s.questions)
const MCQ = '1. First?\n(1) a\n(2) b\n(3) c\nAnswer: 2\n2. Second?\n(1) d\n(2) e\n(3) f\n3. Third?\n(1) g\n(2) h\n(3) i\nAnswer: 1'
const entries = (r, s = r.sections) => s.flatMap((x) => x.questions.map((q) => ({ q, type: x.type, n: r.origin[q.id].n, loose: r.origin[q.id].loose })))

test('changing the kind of a question keeps its place and all its words', () => {
  const { sections } = readPaper(MCQ)
  const [, second] = all(sections)
  for (const type of ['short', 'structured', 'essay', 'blank', 'tf']) {
    const now = changeType(sections, second.id, type, 'en')
    assert.deepEqual(kinds(now), [['mcq', 1], [type, 1], ['mcq', 1]], type)
    assert.deepEqual(all(now).map((q) => q.id), all(sections).map((q) => q.id), type)
    for (const word of ['Second?', 'd', 'e', 'f']) assert.ok(JSON.stringify(all(now)[1]).includes(word), type + word)
    assert.equal(all(now)[1].correct, undefined)
    // Back again: the same paper, in one part.
    assert.deepEqual(changeType(now, second.id, 'mcq', 'en', second).map((s) => s.questions), sections.map((s) => s.questions), type)
  }
  assert.equal(all(changeType(sections, all(sections)[0].id, 'short', 'en'))[0].ans, '(2) b')
})

test('a question that was read as the wrong kind becomes an MCQ, and an answer is taken over only when it is certain', () => {
  const { sections } = readPaper('=== STRUCTURED ===\n1. Which?\n(a) x\n(b) y\n(c) z\n2. Other\n(a) p\nAnswer: long words\n(b) q', 'en')
  const [one, two] = all(sections)
  const first = all(changeType(sections, one.id, 'mcq', 'en'))[0]
  assert.deepEqual([first.options, first.correct], [['x', 'y', 'z'], undefined])
  const second = all(changeType(sections, two.id, 'mcq', 'en'))[1]
  assert.deepEqual([second.options, second.correct, second.ans], [['p', 'q'], undefined, '(a) long words'])
  const short = readPaper('=== SHORT ===\n1. What?\nAnswer: 2', 'en').sections
  const blank = all(changeType(short, all(short)[0].id, 'mcq', 'en'))[0]
  assert.deepEqual(blank.options, ['', '', '', ''])
})

test('a question can be taken out, and the parts around it close up', () => {
  const { sections } = readPaper('1. a?\n(1) x (2) y\n2. word\n3. b?\n(1) z (2) w', 'en')
  assert.deepEqual(kinds(sections), [['mcq', 1], ['short', 1], ['mcq', 1]])
  assert.deepEqual(kinds(dropQuestion(sections, all(sections)[1].id)), [['mcq', 2]])
  assert.deepEqual(dropQuestion(dropQuestion(dropQuestion(sections, all(sections)[0].id), all(sections)[1].id), all(sections)[2].id), [])
})

test('doubtful places: no answer, another number of options, the same option, the same question, marks', () => {
  const doubts = (text) => { const { sections } = readPaper(text, 'en'); return paperProblems(normalizePaper({ settings: { style: 'none' }, sections })).map((x) => [x.k, x.n]) }
  assert.deepEqual(doubts(MCQ), [['answer', '2']])
  assert.deepEqual(doubts('1. a?\n(1) p\n(2) q\n(3) r\nAnswer: 1\n2. b?\n(1) p\n(2) q\nAnswer: 1\n3. c?\n(1) p\n(2) q\n(3) r\nAnswer: 1'), [['count', '2']])
  assert.deepEqual(doubts('1. a?\n(1) p\n(2) q\n(3) r\nAnswer: 1\n2. b?\n(1) p\n(2) q\nAnswer: 1'), [['count', '2']])
  assert.deepEqual(doubts('1. a?\n(1) p\n(2) p\nAnswer: 1'), [['same', '1']])
  assert.deepEqual(doubts('1. a?\n(1) p\n(2) q\nAnswer: 1\n2. a?\n(1) p\n(2) q\nAnswer: 1'), [['twice', '2']])
  assert.deepEqual(doubts('=== STRUCTURED ===\n1. a [10]\n(a) p [4]\nAnswer: x\n(b) q [5]\nAnswer: y'), [['marks', '1']])
})

test('answers pasted later go by number, and an answer that is there already is pointed out', () => {
  const r = readPaper(MCQ, 'en')
  const key = readKey(entries(r), '1-3, 2-1, 3-1')
  assert.deepEqual(key.rows.map((x) => [x.n, x.from, x.to, x.change, x.same]), [[1, 2, 3, true, false], [2, '', 1, false, false], [3, 1, 1, false, true]])
  assert.deepEqual(all(fillKey(r.sections, key.rows.filter((x) => !x.change), 'en')).map((q) => q.correct), [2, 1, 1])
  assert.deepEqual(all(fillKey(r.sections, key.rows, 'en')).map((q) => q.correct), [3, 1, 1])
  const odd = readKey(entries(r), '2-7, 9-1\n3 1 2')
  assert.deepEqual([odd.rows, odd.warnings.map((w) => w.k)], [[], ['range', 'unknown', 'unclear']])
  // After a question is taken out, the list still goes by the numbers it was pasted with.
  const less = dropQuestion(r.sections, all(r.sections)[0].id)
  assert.deepEqual(all(fillKey(less, readKey(entries(r, less), '1-1, 2-3').rows, 'en')).map((q) => q.correct), [3, 1])
})

test('answers pasted later for other kinds of question', () => {
  const r = readPaper('=== TRUE OR FALSE ===\n1. A\n2. B\n=== SHORT ===\n3. C\nAnswer: old\n4. D', 'en')
  const key = readKey(entries(r), '1. False\n2. maybe\n3. new\n4. a longer\none')
  assert.deepEqual(key.warnings.map((w) => [w.k, w.n]), [['unclear', 2]])
  assert.deepEqual(key.rows.map((x) => [x.n, x.change]), [[1, false], [3, true], [4, false]])
  assert.deepEqual(all(fillKey(r.sections, key.rows, 'en')).map((q) => q.ans), ['✗', '', 'new', 'a longer\none'])
  // Options in Sinhala letters were read as parts until the answers came.
  const si = readPaper('1. කුමක්ද?\n(අ) එක\n(ආ) දෙක\n(ඇ) තුන')
  const found = readKey(entries(si), '1. ආ')
  const [q] = all(fillKey(si.sections, found.rows, 'si'))
  assert.deepEqual([q.options, q.correct], [['එක', 'දෙක', 'තුන'], 2])
  // Real parts are never turned into options.
  const real = readPaper('=== STRUCTURED ===\n1. x\n(a) p\n(b) q', 'en')
  assert.deepEqual([readKey(entries(real), '1-2').rows, readKey(entries(real), '1-2').warnings[0].k], [[], 'unclear'])
})

test('a change to one question leaves the others alone', () => {
  const { sections } = readPaper(MCQ, 'en')
  assert.deepEqual(all(patchQuestion(sections, all(sections)[1].id, { correct: 3 })).map((q) => q.correct), [2, 3, 1])
})
