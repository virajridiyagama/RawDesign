import assert from 'node:assert/strict'
import test from 'node:test'
import { gradeLabel } from '../shared/paper.js'
import { readPaper } from '../shared/reader.js'

const MCQ = '1. First?\n(1) a (2) b (3) c\n2. Second?\n(1) d (2) e (3) f\n'
const flat = (r) => r.sections.flatMap((s) => s.questions)
const keys = (text) => flat(readPaper(text)).map((q) => q.correct)

test('bug 1: a list of answers goes to the questions by number, however it is written', () => {
  for (const list of ['Answers: 1-3, 2-1', 'Answers: 1) 3, 2) 1', 'Answers: 1.C 2.A', 'Answers: 1→3, 2→1', 'පිළිතුරු: 1. ඇ 2. අ', 'පිළිතුරු 1. ඇ 2. අ', 'Answers\n1-3\n2-1', 'Answers:\n1 3\n2 1', 'Answer key: 1=C; 2=A', 'Answers: 2-1, 1-3', 'Answers: 1. c) c\n2. (1) d']) {
    const r = readPaper(MCQ + list)
    assert.deepEqual(flat(r).map((q) => q.correct), [3, 1], list)
    assert.deepEqual([r.warnings, r.unread], [[], []], list)
    assert.equal(flat(r)[1].options[2], 'f', list)
  }
  assert.deepEqual(keys(MCQ + '3. Third?\n(1) g (2) h\n1-3, 2-1, 3-2'), [3, 1, 2])
})

test('bug 1: what cannot be understood stays empty, with a warning, and is never guessed', () => {
  const warned = (text) => { const r = readPaper(text); return [flat(r).map((q) => q.correct ?? null), r.warnings.map((w) => [w.k, w.n ?? null])] }
  assert.deepEqual(warned(MCQ + 'Answers: 1-3, 2-?'), [[3, null], [['unclear', 2]]])
  assert.deepEqual(warned(MCQ + 'Answers: 1-3, 2-5'), [[3, null], [['range', 2]]])
  assert.deepEqual(warned(MCQ + 'Answers: 1-3, 2-1, 7-2'), [[3, 1], [['unknown', 7]]])
  assert.deepEqual(warned(MCQ + 'Answers: 1-3, 2-1, 2-2'), [[3, null], [['twice', 2]]])
  // The answer under the question and the list disagree.
  assert.deepEqual(warned('1. First?\n(1) a (2) b\nAnswer: 1\n2. Second?\n(1) c (2) d\nAnswers: 1-2, 2-2'), [[null, 2], [['clash', 1]]])
  // Two different questions are numbered 1.
  assert.deepEqual(warned('=== MCQ ===\n1. a?\n(1) x (2) y\n=== MCQ: more ===\n1. b?\n(1) z (2) w\nAnswers:\n1-2'), [[null, null], [['many', 1]]])
  for (const vague of ['2, 3', 'B and C', '3 kg', 'A body at rest']) assert.deepEqual(warned(`1. a?\n(1) x (2) y (3) z\nAnswer: ${vague}`)[0], [null], vague)
})

test('bug 1: bold letters, one answer alone, and a row of bare numbers', () => {
  assert.deepEqual(keys(MCQ + '### ✅ පිළිතුරු පත්‍රය\n1. **(ඇ)**\n2. **(අ)**'), [3, 1])
  assert.deepEqual(keys(MCQ + 'පිළිතුරු 1. ඇ'), [3, undefined])
  assert.deepEqual(keys(MCQ + 'Answers: 1-3'), [3, undefined])
  const r = readPaper(MCQ + 'Answers: 3 1')
  assert.deepEqual([flat(r).map((q) => [q.correct, q.ans]), r.warnings.length], [[[undefined, undefined], [undefined, undefined]], 1])
})

test('bug 1: a question after the list is still a question, and written answers still work', () => {
  const r = readPaper(MCQ + 'Answers: 1-3, 2-1\n3. Why is the sky blue?\nAnswer: Scattering')
  assert.deepEqual(r.sections.map((s) => [s.type, s.questions.length]), [['mcq', 2], ['short', 1]])
  assert.equal(r.sections[1].questions[0].ans, 'Scattering')
})

test('bug 2: options on the same line as the question', () => {
  const [q] = flat(readPaper('1. 5 + 3 කීයද? (1) 6 (2) 7 (3) 8 (4) 9'))
  assert.deepEqual([q.text, q.options], ['5 + 3 කීයද?', ['6', '7', '8', '9']])
  assert.deepEqual(flat(readPaper('1. 5 + 3 = ? 1) 6 2) 7 3) 8\nAnswer: 3\n2. Pick A. x B. y C. z Answer: B')).map((x) => [x.options, x.correct]), [[['6', '7', '8'], 3], [['x', 'y', 'z'], 2]])
  // Statements in the question are not its options.
  const [s] = flat(readPaper('1. Look: (1) hot (2) cold (3) wet. Which?\n(1) one (2) two (3) three'))
  assert.deepEqual(s.options, ['one', 'two', 'three'])
  assert.deepEqual(flat(readPaper('1. Find $f(1)$ and $f(2)$.'))[0].options, undefined)
})

test('bug 3: Sinhala letter options with the answers at the end are MCQs', () => {
  for (const [a, b] of [['(අ) ජූල්\n(ආ) නිව්ටන්\n(ඇ) වොට්\n(ඈ) පැස්කල්', '(අ) 1\n(ආ) 2\n(ඇ) 3\n(ඈ) 4'], ['(අ) ජූල් (ආ) නිව්ටන් (ඇ) වොට් (ඈ) පැස්කල්', '(අ) 1 (ආ) 2 (ඇ) 3 (ඈ) 4']]) {
    const r = readPaper(`1. බලයේ ඒකකය?\n${a}\n2. අංකය?\n${b}\nපිළිතුරු 1. ආ 2. ඇ`)
    assert.deepEqual(r.sections.map((s) => [s.type, s.questions.length]), [['mcq', 2]])
    assert.deepEqual(flat(r).map((q) => [q.options.length, q.correct]), [[4, 2], [4, 3]])
  }
})

test('bug 3: a real structured question stays one', () => {
  const paper = '1. බලය\n(අ) අර්ථ දක්වන්න. (ලකුණු 4)\n(ආ) ඒකකය ලියන්න. (ලකුණු 2)\n'
  assert.equal(readPaper(paper + 'පිළිතුරු\n1. (අ) තල්ලුව').sections[0].type, 'structured')
  assert.equal(readPaper(paper + 'පිළිතුරු 1. ආ 2. ඇ').sections[0].type, 'structured')
  assert.equal(readPaper('=== STRUCTURED ===\n1. x\n(a) mass\n(b) weight\nAnswers:\n1. b').sections[0].type, 'structured')
  const r = readPaper('1. Think\n(a) What is mass?\n(b) What is force?\nAnswer: a push or a pull')
  assert.deepEqual([r.sections[0].type, r.sections[0].questions[0].parts.map((p) => p.ans)], ['structured', ['', 'a push or a pull']])
})

test('bug 4: a grade given as a bare number is shown in words', () => {
  assert.deepEqual([gradeLabel('10', 'si'), gradeLabel(' 10 ', 'en'), gradeLabel(9, 'si')], ['10 ශ්‍රේණිය', 'Grade 10', '9 ශ්‍රේණිය'])
  assert.deepEqual([gradeLabel('10 ශ්‍රේණිය', 'si'), gradeLabel('Grade 10', 'si'), gradeLabel('', 'si'), gradeLabel('2026 A/L', 'si')], ['10 ශ්‍රේණිය', 'Grade 10', '', '2026 A/L'])
})
