import {
  AlignmentType, BorderStyle, Document, Footer, HeightRule, ImageRun, Math as Equation, MathFraction, MathRadical, MathRun, MathSubScript, MathSuperScript,
  Packer, PageBreak, PageNumber, Paragraph, SectionType, ShadingType, TabStopType, Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType,
} from 'docx'
import { WORDS, questionLabel, sectionLabel, wordList, lineCount, normalizePaper, optionColumns, partLabel, shuffledAnswers, startNumbers, statementLabel, subLabel } from '../shared/paper.js'
import { parseRich, plain } from '../shared/rich.js'
import { KEYS, PAIR_HEAD, itemLabel, responseLabel } from '../shared/paper.js'
import { PERIODS, SERIES } from '../shared/periodic.js'

// Nirmala UI ships with Windows and covers Sinhala and Latin.
const FONT = 'Nirmala UI'
const run = (text, o = {}) => new TextRun({ text: String(text ?? ''), font: FONT, ...o })

// Word gets a written-out form of what only a drawing can show.
function mathRuns(nodes) {
  const out = []
  for (const n of nodes) {
    if (n.t === 'arrow' || n.t === 'ring') out.push(new MathRun(plain([n])))
    else if (n.t === 'text') out.push(new MathRun(n.v))
    else if (n.t === 'frac') out.push(new MathFraction({ numerator: mathRuns(n.a), denominator: mathRuns(n.b) }))
    else if (n.t === 'sqrt') out.push(new MathRadical({ children: mathRuns(n.c) }))
    else {
      const base = out.length ? [out.pop()] : [new MathRun('')]
      out.push(n.t === 'sup' ? new MathSuperScript({ children: base, superScript: mathRuns(n.c) }) : new MathSubScript({ children: base, subScript: mathRuns(n.c) }))
    }
  }
  return out
}
// Fractions and roots become Word equations; everything else stays ordinary, editable text.
function rich(text, o = {}) {
  return parseRich(text).flatMap(function one(n) {
    if (n.t === 'text') return n.v.split('\n').map((v, i) => run(v, { ...o, ...(n.b && { bold: true }), ...(n.i && { italics: true }), ...(i && { break: 1 }) }))
    if (n.t === 'arrow') return [run(` ${plain(n.a) || ''}${plain(n.b) ? ' / ' + plain(n.b) : ''} → `, o)]
    if (n.t === 'ring') return [run([plain(n.a), '⌬', plain(n.b)].filter(Boolean).join(' – '), o)]
    if (n.t === 'frac' || n.t === 'sqrt') return [new Equation({ children: mathRuns([n]) })]
    const flat = n.c.some((c) => c.t !== 'text')
    if (flat) return [new Equation({ children: mathRuns([n]) })]
    return n.c.map((c) => run(c.v, { ...o, ...(c.i && { italics: true }), ...(n.t === 'sup' ? { superScript: true } : { subScript: true }) }))
  })
}
const para = (children, o = {}) => new Paragraph({ spacing: { after: 90 }, ...o, children })
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
const solid = { style: BorderStyle.SINGLE, size: 8, color: '000000' }
const all = (b) => ({ top: b, bottom: b, left: b, right: b })
const cell = (children, width, border = none, o = {}) => new TableCell({ borders: all(border), width: { size: width, type: WidthType.DXA }, margins: { top: 60, bottom: 60, left: 90, right: 90 }, children: children.length ? children : [para([])], ...o })
const table = (widths, rows, border = none, outer = border) => new Table({
  width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
  borders: { ...all(outer), insideHorizontal: border, insideVertical: border }, rows: rows.map((cells) => new TableRow({ cantSplit: true, children: cells })),
})

function image(asset, maxPx) {
  const m = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(asset?.url || '')
  const w = Number(asset?.w); const h = Number(asset?.h)
  if (!m || !(w > 0) || !(h > 0)) return null
  const s = Math.min(maxPx / w, 850 / h)
  return new ImageRun({ type: m[1] === 'png' ? 'png' : 'jpg', data: Buffer.from(m[2], 'base64'), transformation: { width: Math.round(w * s), height: Math.round(h * s) } })
}

export async function paperToDocx(data) {
  const paper = normalizePaper(data)
  const { header: h, settings: set, assets, sections } = paper
  const words = WORDS[set.lang]
  const margin = 1000
  const full = 11906 - margin * 2
  const gap = 400
  const width = set.cols === 2 ? (full - gap) / 2 : full
  const px = (twips) => twips / 15
  const center = { alignment: AlignmentType.CENTER }
  const picture = (img, w, o) => {
    const a = img && assets[img.asset]
    // A stretched picture keeps its new shape in Word too.
    const r = a && image(Number(img.r) > 0 ? { ...a, h: a.w / Math.min(20, Math.max(0.1, Number(img.r))) } : a, (px(w) * (Number(img.w) || 40)) / 100)
    const side = { left: AlignmentType.LEFT, right: AlignmentType.RIGHT }[img?.align]
    return r ? [para([r], side ? { ...o, alignment: side } : o)] : []
  }
  const lines = (n, w = width, indent = 0) => Array.from({ length: lineCount(n) }, () => new Paragraph({ spacing: { before: 130, after: 0 }, indent: { left: indent }, tabStops: [{ type: TabStopType.RIGHT, position: Math.round(w), leader: 'dot' }], children: [new TextRun({ text: '\t', font: FONT })] }))
  const hang = (left) => ({ indent: { left, hanging: 440 }, tabStops: [{ type: TabStopType.LEFT, position: left }] })
  const mark = (m) => (m ? `  (${words.marks} ${m})` : '')

  // ---- top of the paper ----
  const top = []
  const subject = [h.subject, h.paperNo].filter(Boolean).join('  ')
  const logo = set.logo && image(assets[set.logo], 90)
  if (logo) top.push(para([logo], center))
  if (set.style === 'exam') {
    const side = Math.round(full * 0.32)
    top.push(table([full], [[cell([
      ...(h.school ? [para([run(h.school, { bold: true, size: 28 })], center)] : []), ...(h.exam ? [para([run(h.exam, { bold: true })], center)] : []), ...(h.grade ? [para([run(h.grade)], center)] : []),
    ], full, solid)]], solid))
    top.push(table([side, full - side * 2, side], [[
      cell([para([run(subject, { bold: true })])], side, solid), cell([para([run(h.code, { bold: true, size: 28 })], center)], full - side * 2, solid, { verticalAlign: VerticalAlign.CENTER }),
      cell([para([run(h.time, { bold: true })], center)], side, solid)]], solid))
    top.push(para([]))
  } else if (set.style === 'unit' || set.style === 'grid') {
    const thick = { style: BorderStyle.SINGLE, size: set.style === 'unit' ? 36 : 12, color: '000000' }
    const side = Math.round(full * 0.2)
    top.push(table([side, full - side * 2, side], [[
      cell(h.paperNo ? [para([run(`${words.no} ${h.paperNo}`, { bold: true })], center)] : [], side, none, { verticalAlign: VerticalAlign.CENTER }),
      cell([...(h.school ? [para([run(h.school, { bold: true, size: 32 })], center)] : []), ...(h.grade ? [para([run(h.grade)], center)] : []), para([run(h.subject, { bold: true, size: 36 })], center),
        ...(h.exam ? [para([run(` ${h.exam} `, { bold: true, ...(set.style === 'unit' && { color: 'FFFFFF', shading: { type: ShadingType.CLEAR, fill: '000000', color: 'auto' } }) })], center)] : [])], full - side * 2, none),
      cell([...(h.marks ? [para([run(`${words.marks} ...... / ${h.marks}`, { bold: true })], center)] : []), ...(h.time ? [para([run(`${words.time} ${h.time}`)], center)] : [])], side, none, { verticalAlign: VerticalAlign.BOTTOM }),
    ]], none, thick), para([]))
  } else if (set.style !== 'none') {
    if (h.school) top.push(para([run(h.school, { bold: true, size: 32 })], center))
    if (h.exam) top.push(para([run(h.exam, { bold: true, size: 28 })], center))
    top.push(para([run([h.grade, subject].filter(Boolean).join(' – '), { bold: true })], center))
    if (h.time) top.push(para([run(`${words.time}: ${h.time}`)], { alignment: AlignmentType.RIGHT }))
  }
  if (set.name) top.push(para([run(`${words.name}: ${'.'.repeat(50)}   ${words.index}: ${'.'.repeat(24)}`)]))
  if (h.topic) top.push(para([run(h.topic, { bold: true, size: 28 })], center))
  const notes = paper.instructions.filter((x) => x.trim())
  if (notes.length) top.push(table([full], [[cell([para([run(words.instructions, { bold: true })]), ...notes.map((n) => para([run('*  '), ...rich(n)], { indent: { left: 300, hanging: 300 } }))], full, solid)]], solid), para([]))

  // ---- questions ----
  const starts = startNumbers(paper)
  const body = []
  sections.forEach((s, si) => {
    if (s.type !== 'free' || s.title?.trim()) body.push(para([run(`${sectionLabel(paper, si)} `, { bold: true }), ...rich(s.title, { bold: true }), run(set.unit ? '' : mark(s.marks), { bold: true })], { spacing: { before: 200, after: 120 }, keepNext: true, pageBreakBefore: Boolean(s.newPage) }))
    else if (s.newPage) body.push(para([], { pageBreakBefore: true }))
    if (s.passage?.trim()) {
      const verses = s.passage.split(/\n\s*\n/)
      if (s.verse) { const w = Math.floor(width / verses.length); body.push(table(verses.map(() => w), [verses.map((v) => cell([para(rich(v))], w))])) } else for (const v of s.passage.split('\n')) if (v.trim()) body.push(para(rich(v), { indent: { firstLine: 500 }, alignment: AlignmentType.JUSTIFIED }))
    }
    const boxes = wordList(s.words)
    if (boxes.length) {
      const cols = Math.min(boxes.length, boxes.length > 9 ? 5 : 3); const w = Math.floor(width / cols)
      body.push(table(Array(cols).fill(w), Array.from({ length: Math.ceil(boxes.length / cols) }, (_, r) => Array.from({ length: cols }, (_, k) => cell(boxes[r * cols + k] ? [para(rich(boxes[r * cols + k]), center)] : [], w, solid))), solid), para([]))
    }
    body.push(...picture(s.image, width, center))
    if (s.table?.head.length) {
      const n = s.table.head.length; const w = Math.floor(width / n)
      body.push(table(Array(n).fill(w), [s.table.head.map((x) => cell([para(rich(x, { bold: true }), center)], w, solid)), ...Array.from({ length: s.table.rows }, (_, r) => s.table.head.map((_, i) => cell(s.table.cells[r]?.[i] ? [para(rich(s.table.cells[r][i]), center)] : [], w, solid)))], solid), para([]))
    }
    if (s.periodic) {
      const w = Math.floor(width / 18)
      const rows = (grid) => table(Array(18).fill(w), grid.map((r) => r.map((e) => cell(e ? [para([run(String(e[0]), { size: 12 })], center), para([run(e[1], { bold: true, size: 16 })], center)] : [], w, e ? solid : none, { margins: { top: 20, bottom: 20, left: 10, right: 10 } }))), none)
      body.push(rows(PERIODS), para([]), rows(SERIES), para([]))
    }
    if (KEYS[s.type]) {
      const k = KEYS[s.type][set.lang]; const n = k[0].length; const w = Math.floor(width / n)
      body.push(table(Array(n).fill(w), k.map((r, ri) => r.map((x) => cell([para([run(x, { bold: ri === 0 })], center)], w, solid))), solid), para([]))
    }
    const finish = () => {
      const { kind, n } = s.space || {}
      if (kind === 'box') body.push(new Table({ width: { size: width, type: WidthType.DXA }, columnWidths: [width], rows: [new TableRow({ height: { value: Math.min(n, 30) * 450, rule: HeightRule.EXACT }, children: [cell([], width, solid)] })] }), para([]))
      else if (kind === 'squares') { const w = Math.floor(width / 24); body.push(new Table({ width: { size: w * 24, type: WidthType.DXA }, columnWidths: Array(24).fill(w), rows: Array.from({ length: n }, () => new TableRow({ height: { value: w, rule: HeightRule.EXACT }, children: Array.from({ length: 24 }, () => new TableCell({ width: { size: w, type: WidthType.DXA }, children: [new Paragraph({ children: [] })] })) })) }), para([])) }
      else if (kind === 'omr') { const five = set.style === 'exam' ? '①  ②  ③  ④  ⑤' : '①  ②  ③  ④'; const rows = Math.ceil(n / 4); const w = Math.floor(width / 4); body.push(table(Array(4).fill(w), Array.from({ length: rows }, (_, r) => Array.from({ length: 4 }, (_, k) => { const x = k * rows + r + 1; return cell(x <= n ? [para([run(`${x}.  ${five}`)])] : [], w) })))) }
      else if (kind) body.push(...lines(n))
      if (set.unit && s.marks) body.push(para([run(`(${s.marks})`)], { alignment: AlignmentType.RIGHT }))
    }
    if (s.type === 'match') {
      const a = shuffledAnswers(s.questions)
      const w = [0.44, 0.2, 0.36].map((x) => Math.round(width * x))
      if (s.questions.length) body.push(table(w, s.questions.map((q, i) => [cell([para([run(`${questionLabel(paper, starts[si], i)} `), ...rich(q.text)]), ...picture(q.image, w[0])], w[0]), cell([para([run('•          •')], center)], w[1]), cell([para(rich(a[i]))], w[2])])))
      finish()
      return
    }
    if (s.type === 'pair') {
      const w = [0.08, 0.46, 0.46].map((x) => Math.round(width * x))
      body.push(table(w, [[cell([], w[0], solid), ...PAIR_HEAD[set.lang].map((x, c) => cell([para([run(x, { bold: true })], center)], w[c + 1], solid))], ...s.questions.map((q, i) => [cell([para([run(questionLabel(paper, starts[si], i), { bold: true })])], w[0], solid), cell([para(rich(q.text))], w[1], solid), cell([para(rich(q.answer))], w[2], solid)])], solid), para([]))
      finish()
      return
    }
    s.questions.forEach((q, i) => {
      const out = []
      const beside = q.image && q.image.side !== 'below' && set.cols === 1 && image(assets[q.image.asset], 10)
      const share = beside ? Math.min(60, Number(q.image.w) || 40) / 100 : 0
      const w = Math.round(width * (1 - share))
      out.push(para([run(`${questionLabel(paper, starts[si], i)}\t`, { bold: !set.unit }), ...rich(q.text), ...(q.choices ? [run('\t( '), ...rich(q.choices), run(' )')] : []), ...(s.type === 'short' && s.inline ? [run(' \t')] : []), run((s.type === 'tf' ? '   (......)' : '') + mark(q.marks))], { ...hang(440), ...((q.choices || s.inline) && { tabStops: [{ type: TabStopType.LEFT, position: 440 }, s.inline ? { type: TabStopType.RIGHT, position: Math.round(w), leader: 'dot' } : { type: TabStopType.LEFT, position: Math.round(w * 0.62) }] }), keepNext: Boolean(q.options || q.parts?.length || q.image) }))
      if (q.newPage) body.push(para([], { pageBreakBefore: true, spacing: { after: 0 } }))
      if (q.image && !beside) out.push(...picture(q.image, width, center))
      const said = s.type === 'multi' ? [] : (q.statements || []).filter((x) => String(x).trim())
      said.forEach((x, k) => out.push(para([run(`${statementLabel(k)}\t`), ...rich(x)], { ...hang(1100), keepNext: true })))
      if (said.length) out.push(para([run(words.among)], { indent: { left: 440 }, keepNext: true }))
      if (s.type === 'mcq' && q.options.length) {
        const cols = optionColumns(q, px(w) / 8.5)
        const cw = Math.floor((w - 440) / cols)
        const rows = []
        for (let k = 0; k < q.options.length; k += cols) rows.push(Array.from({ length: cols }, (_, c) => { const n = k + c; return n < q.options.length ? cell([para([run(`(${n + 1}) `), ...rich(q.options[n])], { spacing: { after: 20 } }), ...picture(q.optionImages?.[n] && { asset: q.optionImages[n], w: 90 }, cw)], cw) : cell([], cw) }))
        const t = new Table({ width: { size: cw * cols, type: WidthType.DXA }, columnWidths: Array(cols).fill(cw), indent: { size: 440, type: WidthType.DXA }, borders: { ...all(none), insideHorizontal: none, insideVertical: none }, rows: rows.map((c) => new TableRow({ cantSplit: true, children: c })) })
        out.push(t)
      }
      if (s.type === 'multi') q.statements.forEach((x, k) => out.push(para([run(`${responseLabel(k)}\t`, { italics: true }), ...rich(x)], hang(880))))
      if (s.type === 'short' && !s.inline) out.push(...lines(q.lines ?? 1, w, 440))
      ;(beside ? body.push(table([w, width - w], [[cell(out, w), cell(picture({ ...q.image, w: 96 }, width - w), width - w)]])) : body.push(...out))
      for (const [k, part] of (q.parts || []).entries()) {
        body.push(para([run(`${partLabel(k)}\t`), ...rich(part.text), run(mark(part.marks))], hang(880)), ...picture(part.image, width, center), ...lines(part.lines, width, 880))
        for (const [m, sub] of part.subs.entries()) body.push(para([run(`${subLabel(m)}\t`), ...rich(sub.text), run(mark(sub.marks))], hang(1360)), ...picture(sub.image, width, center), ...lines(sub.lines, width, 1360), ...sub.items.flatMap((t, x) => [para([run(`${itemLabel(x)}\t`), ...rich(t.text)], hang(1800)), ...lines(t.lines, width, 1800)]))
      }
      body.push(para([], { spacing: { after: 40 } }))
    })
    finish()
  })

  const key = set.key ? sections.flatMap((s, si) => (s.type === 'mcq' ? s.questions.map((q, i) => `${starts[si] + i}. ${q.correct ? `(${q.correct})` : '–'}`) : [])) : []
  if (key.length) body.push(para([new PageBreak(), run(words.key, { bold: true, size: 30 })]), ...Array.from({ length: Math.ceil(key.length / 5) }, (_, i) => para([run(key.slice(i * 5, i * 5 + 5).join('\t'))], { tabStops: [1, 2, 3, 4].map((n) => ({ type: TabStopType.LEFT, position: n * Math.floor(width / 5) })) })))

  const border = { style: BorderStyle.SINGLE, size: 8, space: 14, color: '000000' }
  const page = { size: { width: 11906, height: 16838 }, margin: { top: margin, bottom: margin, left: margin, right: margin }, ...(['exam', 'unit', 'kids'].includes(set.style) && { borders: { pageBorderTop: border, pageBorderBottom: border, pageBorderLeft: border, pageBorderRight: border } }) }
  const footers = { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ font: FONT, size: 18, children: ['- ', PageNumber.CURRENT, ' -'] })] })] }) }
  const doc = new Document({
    styles: { default: { document: { run: { font: FONT, size: Math.round(set.size * 1.6) } } } },
    sections: set.cols === 2
      ? [{ properties: { page }, footers, children: top }, { properties: { page, type: SectionType.CONTINUOUS, column: { count: 2, space: gap, separate: true } }, footers, children: body }]
      : [{ properties: { page }, footers, children: [...top, ...body] }],
  })
  return Packer.toBuffer(doc)
}
