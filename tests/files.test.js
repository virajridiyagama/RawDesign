import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Document, ImageRun, LevelFormat, Math as Eq, MathFraction, MathRun, Packer, Paragraph, Table, TableCell, TableRow, TextRun } from 'docx'
import { available, choose } from '../shared/auto.js'
import { readDocx, xml } from '../shared/docx-read.js'
import { flowText, isFm, placePictures } from '../shared/flow.js'
import { broken, drawnOrder, orderSinhala, pagesToBlocks } from '../shared/pdf-lines.js'
import { readPaper } from '../shared/reader.js'

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
const P = (text, more) => new Paragraph({ ...more, children: [new TextRun(text)] })
const word = async (children, numbering) => new Uint8Array(await Packer.toBuffer(new Document({ numbering, sections: [{ children }] })))

test('a Word paper comes in with its numbers, options, formulas and pictures', async () => {
  const numbering = { config: [{ reference: 'q', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.' }, { level: 1, format: LevelFormat.DECIMAL, text: '(%2)' }] }] }
  const q = { numbering: { reference: 'q', level: 0 } }; const o = { numbering: { reference: 'q', level: 1 } }
  const bytes = await word([
    P('බහුවරණ ප්‍රශ්න'),
    new Paragraph({ ...q, children: [new TextRun('H'), new TextRun({ text: '2', subScript: true }), new TextRun('O යනු?')] }),
    new Paragraph({ children: [new ImageRun({ type: 'png', data: PNG, transformation: { width: 90, height: 60 } })] }),
    P('ජලය', o), P('වායුව', o), P('ලෝහය', o),
    P('දෙවැන්න කුමක්ද?', q),
    new Table({ rows: [new TableRow({ children: ['(1) අ', '(2) ආ', '(3) ඇ'].map((t) => new TableCell({ children: [P(t)] })) })] }),
    new Paragraph({ ...q, children: [new TextRun('අගය '), new Eq({ children: [new MathFraction({ numerator: [new MathRun('1')], denominator: [new MathRun('2')] })] })] }),
    P('a < b & c', o), P('b', o), P('c', o),
  ], numbering)
  const file = await readDocx(bytes); const order = []
  const text = flowText(file.blocks, order)
  assert.match(text, /^1\. H\$_\{2\}\$O යනු\?$/m); assert.match(text, /^\(3\) ලෝහය$/m); assert.match(text, /^\(1\) a < b & c$/m, 'small list starts again')
  assert.match(text, /\\frac\{1\}\{2\}/); assert.equal(order.length, 1)
  const got = readPaper(text)
  assert.deepEqual(got.sections.map((s) => [s.type, s.questions.length]), [['mcq', 3]])
  const [first, second] = placePictures(got.sections, () => ({ asset: 'x', w: 40 }))[0].questions
  assert.deepEqual([first.image, first.options, second.options], [{ asset: 'x', w: 40 }, ['ජලය', 'වායුව', 'ලෝහය'], ['අ', 'ආ', 'ඇ']])
  assert.ok(!JSON.stringify([first, second]).includes('Picture'))
})

test('old Sinhala fonts are found and changed', async () => {
  const bytes = await word([new Paragraph({ children: [new TextRun({ text: 'wï', font: 'FMAbhaya' }), new TextRun({ text: 'ud', font: 'FMAbhaya' }), new TextRun({ text: ' plain', font: 'Arial' })] })])
  const file = await readDocx(bytes, (t) => `<${t}>`)
  assert.equal(file.blocks[0].runs.map((r) => r.t).join(''), '<wïud> plain', 'pieces of one word are changed together'); assert.equal(file.fm, true)
  assert.deepEqual(['FMAbhaya', 'ABCDEF+FM-Bindumathi', 'DL-Manel-bold.', 'Arial', 'fm radio'].map(isFm), [true, true, true, false, false])
})

test('a file that is not Word says so', async () => {
  await assert.rejects(readDocx(new TextEncoder().encode('hello there, this is not a zip file')), { code: 'notzip' })
  assert.deepEqual(xml('<a b="1 > 0"><c/>x &amp; y</a>').c[0].a, { b: '1 > 0' })
})

// A line of text as a PDF gives it: word by word.
const row = (y, text, x = 50, size = 11) => { let at = x; return text.split(' ').map((t) => { const p = { t, x: at, y, w: t.length * 5, size }; at += t.length * 5 + 4; return p }) }
const long = 'this is a long line of words that goes right across to the far edge of it'
test('the pieces of a PDF become lines and paragraphs', () => {
  const pieces = [...row(20, 'School name here'), ...row(100, '1. ' + long), ...row(114, 'and ends here.'), ...row(135, '(1) one'), ...row(135, '(2) two', 200), ...row(160, '2. Second?'), { t: '2', x: 100, y: 164, w: 4, size: 6 }, ...row(820, '- 1 -', 290)]
  const text = flowText(pagesToBlocks([{ width: 595, height: 842, pieces, pics: [{ pic: 'a', x: 60, y: 200, w: 50, h: 40 }] }]))
  assert.equal(text, `School name here\n1. ${long} and ends here.\n(1) one   (2) two\n2. Second?$_{2}$\n[Picture 1]`)
})
test('two columns are read one after the other', () => {
  const pieces = [...row(60, 'A heading that runs over the middle of the whole page from left to right side')]
  for (let i = 1; i <= 12; i++) pieces.push(...row(80 + i * 15, `${i}. left question words`, 50), ...row(80 + i * 15, `${i + 12}. right question words`, 320))
  const lines = flowText(pagesToBlocks([{ width: 595, height: 842, pieces }])).split('\n')
  assert.deepEqual(lines.slice(1).map((l) => parseInt(l)), Array.from({ length: 24 }, (_, i) => i + 1))
})
test('Sinhala kept as it was drawn is put in order', () => {
  const drawn = 'ෙපාත ෙක්ක් ෙතාරතුරු'
  assert.ok(drawnOrder(drawn)); assert.ok(!drawnOrder('පොත කේක් තොරතුරු'))
  assert.equal(orderSinhala('ෙපාත'), 'පොත'.normalize('NFC')); assert.equal(orderSinhala('ෙප්‍රම'), 'ප්‍රෙම')
  assert.ok(!broken('පොත කේක් තොරතුරු හොඳයි')); assert.ok(broken('ප\u0000ත ක\u0000ක් ත\u0000රතුරු'))
})

test('the paper that makes itself shares out the lessons and takes the unused first', () => {
  const list = Array.from({ length: 12 }, (_, i) => ({ _id: 'q' + i, type: i < 9 ? 'mcq' : 'essay', subject: 'S', grade: '10', topic: i % 3 ? 'one' : 'two', used: i % 3 === 1 ? 4 : 0, answered: i % 2 === 0 }))
  list.push({ _id: 'whole', type: 'mcq', whole: true, subject: 'S', grade: '10' }, { _id: 'other', type: 'mcq', subject: 'T', grade: '10' })
  const f = { subject: 'S', grade: '10' }
  assert.deepEqual(available(list, f), { mcq: 9, essay: 3 }); assert.deepEqual(available(list, { ...f, topics: ['two'] }), { mcq: 3, essay: 1 })
  const r = choose(list, f, { essay: 1, mcq: 4 })
  assert.equal(r.ids.length, 5); assert.equal(new Set(r.ids).size, 5); assert.ok(list.find((x) => x._id === r.ids[4]).type === 'essay', 'MCQ first')
  const mcq = r.ids.slice(0, 4).map((id) => list.find((x) => x._id === id)); assert.equal(mcq.filter((x) => x.topic === 'two').length, 2); assert.ok(mcq.every((x) => !x.used))
  assert.deepEqual(choose(list, f, { mcq: 20 }).short, { mcq: 11 })
})
