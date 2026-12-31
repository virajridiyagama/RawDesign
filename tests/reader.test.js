import assert from 'node:assert/strict'
import test from 'node:test'
import { isAnswered } from '../shared/paper.js'
import { aiRequest, readPaper } from '../shared/reader.js'

const types = (r) => r.sections.map((s) => [s.type, s.questions.length])

test('a whole paper in the asked layout is read with its answers and marks', () => {
  const r = readPaper(`Sure! Here is your paper:
\`\`\`text
TITLE: Term Test
SUBJECT: විද්‍යාව
=== MCQ ===
1. බලයේ ඒකකය?
(1) $J$ (2) $N$ (3) $f(2)$ (4) W
Answer: 2
Reason: $F = ma$
2. Two
(1) a
(2) b
Answer: (1) a
=== STRUCTURED ===
1. Stem [10]
(a) First [4]
(i) Small [2]
Answer: one
1. a list inside the answer
(ii) Small two [2]
Answer: two
(b) Second [6]
Answer: three
=== ESSAY ===
1. Explain [10]
Answer:
- Point one [6]
- Point two [4]
=== TRUE OR FALSE ===
1. Water is wet.
Answer: True
\`\`\`
Hope this helps!`)
  assert.deepEqual(types(r), [['mcq', 2], ['structured', 1], ['essay', 1], ['tf', 1]])
  const [mcq, st, es, tf] = r.sections
  assert.deepEqual(mcq.questions[0].options, ['$J$', '$N$', '$f(2)$', 'W'])
  assert.deepEqual(mcq.questions.map((q) => q.correct), [2, 1])
  assert.equal(mcq.questions[0].ans, '$F = ma$')
  const q = st.questions[0]
  assert.equal(q.text, 'Stem'); assert.equal(q.marks, '10')
  assert.deepEqual(q.parts.map((p) => [p.text, p.marks, p.subs.length]), [['First', '4', 2], ['Second', '6', 0]])
  assert.equal(q.parts[0].subs[0].ans, 'one\n1. a list inside the answer')
  assert.deepEqual(es.questions[0].points.map((p) => [p.text, p.marks]), [['Point one', '6'], ['Point two', '4']])
  assert.equal(tf.questions[0].ans, '✓')
  assert.ok(r.sections.every((s) => s.questions.every((x) => isAnswered(x, s.type))))
  assert.deepEqual([r.header.exam, r.header.subject, r.unread], ['Term Test', 'විද්‍යාව', []])
})

test('other ways of writing the same thing', () => {
  const r = readPaper(`### Part A – Multiple Choice Questions
**1.** The speed is \\(3 \\text{ m s}^{-1}\\)?
A. one
B. two
**Answer: B**
**2.** Which \\[ \\dfrac{1}{2} \\]
A) x  B) y  C) z

### Answers
2. C
`)
  assert.deepEqual(types(r), [['mcq', 2]])
  const [a, b] = r.sections[0].questions
  assert.deepEqual([a.options, a.correct], [['one', 'two'], 2])
  assert.equal(a.text, 'The speed is $3 " m s"^{-1}$?')
  assert.deepEqual([b.options, b.correct], [['x', 'y', 'z'], 3])
  assert.match(b.text, /\$\\frac\{1\}\{2\}\$/)
})

test('no headings: the kind is seen from the question, and lost lines are reported', () => {
  const r = readPaper('Hello there\n1. Choose\n(1) a (2) b\nපිළිතුර: 1\n2. Explain gravity\n3. The sky is ______ .\n4. Look at 2.5 kg\n(a) mass\n(b) weight\n[DIAGRAM: a box]')
  assert.deepEqual(types(r), [['mcq', 1], ['short', 1], ['blank', 1], ['structured', 1]])
  assert.deepEqual(r.unread, ['Hello there'])
  assert.equal(r.drawn, 1)
  assert.deepEqual(types(readPaper('')), [])
  assert.equal(readPaper('=== MCQ ===\n1. a\n(a) x\n(b) y\nAnswer: b').sections[0].questions[0].correct, 2)
})

test('an answer that is not one of the options is kept for the teacher to see', () => {
  const [q] = readPaper('=== MCQ ===\n1. a\n(1) x\n(2) y\nAnswer: 5').sections[0].questions
  assert.equal(q.correct, undefined)
  assert.equal(q.ans, '5')
})

test('the example in the request can itself be read', () => {
  const text = aiRequest({ mode: 'new', subject: 'Science', lang: 'en', options: 5, counts: { mcq: 1, short: 1, structured: 1, essay: 1, blank: 1, tf: 1 } })
  const r = readPaper(text.slice(text.indexOf('=== MCQ')))
  assert.deepEqual(types(r), [['mcq', 1], ['short', 1], ['structured', 1], ['essay', 1], ['blank', 1], ['tf', 1]])
  assert.equal(r.sections[0].questions[0].options.length, 5)
  assert.ok(!text.includes('undefined'))
  assert.match(aiRequest({ mode: 'scan' }), /attached pictures/)
})

test('a list of answers at the end finds its questions', () => {
  const r = readPaper('1. a\n(1) x (2) y\n2. b\n(1) x (2) y\n3. Why?\nAnswers:\n1. (2)   2. (1)\n3. Because.\nof this')
  assert.deepEqual(types(r), [['mcq', 2], ['short', 1]])
  assert.deepEqual(r.sections[0].questions.map((q) => q.correct), [2, 1])
  assert.equal(r.sections[1].questions[0].ans, 'Because.\nof this')
})

test('Sinhala text the way an AI writes it when nobody gave it a layout', () => {
  const r = readPaper(`# 📘 විද්‍යාව ප්‍රශ්න පත්‍රය – 10 ශ්‍රේණිය

---
## I කොටස – බහුවරණ ප්‍රශ්න (MCQ)

**1. බලයේ SI ඒකකය කුමක්ද?**
- (අ) ජූල්
- (ආ) නිව්ටන්
- (ඇ) වොට්
- (ඈ) පැස්කල්

✅ **පිළිතුර: (ආ) නිව්ටන්**

2️⃣ ජලයේ සූත්‍රය?
අ) $H_2O$
ආ) $CO_2$
**නිවැරදි පිළිතුර:** අ
**හේතුව:** හයිඩ්‍රජන් දෙකයි

## II කොටස – ව්‍යුහගත ප්‍රශ්න (ලකුණු 20)
1. ප්‍රභාසංස්ලේෂණය (ලකුණු 10)
(අ) අර්ථ දක්වන්න. (ලකුණු 4)
පිළිතුර: ආහාර නිපදවීම
(ආ) සාධක ලියන්න. (ලකුණු 6)
පිළිතුර: ආලෝකය`)
  assert.deepEqual(types(r), [['mcq', 2], ['structured', 1]])
  assert.deepEqual([r.header.subject, r.header.grade, r.unread], ['විද්‍යාව', '10 ශ්‍රේණිය', []])
  const [a, b] = r.sections[0].questions
  assert.deepEqual([a.text, a.options, a.correct], ['බලයේ SI ඒකකය කුමක්ද?', ['ජූල්', 'නිව්ටන්', 'වොට්', 'පැස්කල්'], 2])
  assert.deepEqual([b.options.length, b.correct, b.ans], [2, 1, 'හයිඩ්‍රජන් දෙකයි'])
  assert.deepEqual(r.sections[1].questions[0].parts.map((p) => [p.text, p.marks, p.ans]), [['අර්ථ දක්වන්න.', '4', 'ආහාර නිපදවීම'], ['සාධක ලියන්න.', '6', 'ආලෝකය']])
})

test('options that look like parts, and options numbered 1) 2)', () => {
  const r = readPaper('1. First?\na) x\nb) y\nc) z\nAnswer: b) y\n2. Second?\na) p\nb) q ✅\nAnswer: b\n3. Third?\n1) one\n2) two\n3) three\nපිළිතුර: 3\n4. අ.පො.ස. විභාගය ගැන ලියන්න.')
  assert.deepEqual(types(r), [['mcq', 3], ['short', 1]])
  assert.deepEqual(r.sections[0].questions.map((q) => [q.options.length, q.correct]), [[3, 2], [2, 2], [3, 3]])
  assert.equal(r.sections[0].questions[0].ans, undefined)
  assert.equal(r.sections[1].questions[0].text, 'අ.පො.ස. විභාගය ගැන ලියන්න.')
  assert.equal(readPaper('ප්‍රශ්නය 1\nගුරුත්වය යනු?\nප්‍රශ්නය 2: වේගය යනු?').sections[0].questions.length, 2)
})
