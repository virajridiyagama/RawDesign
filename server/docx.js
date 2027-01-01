import {
  AlignmentType, BorderStyle, Document, Footer, HeightRule, ImageRun, Math as Equation, MathFraction, MathRadical, MathRun, MathSubScript, MathSuperScript,
  Header, Packer, PageBreak, PageNumber, Paragraph, SectionType, ShadingType, TabStopType, Table, TableCell, TableRow, TextRun, VerticalAlign, WidthType,
} from 'docx'
import { fillHead, WORDS, schemePaper, schemeRows, questionLabel, sectionLabel, wordList, lineCount, normalizePaper, optionColumns, partLabel, shuffledAnswers, startNumbers, statementLabel, subLabel } from '../shared/paper.js'
import { parseRich, plain } from '../shared/rich.js'
import { KEYS, gradeLabel, PAIR_HEAD, itemLabel, responseLabel } from '../shared/paper.js'
import { TERM, codeBoxes, coverParts, eitherLine } from '../shared/paper.js'
import { sizeOf } from '../shared/sheets.js'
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

export async function paperToDocx(data, scheme = false, size = 'A4') {
  const paper = scheme ? schemePaper(normalizePaper(data)) : normalizePaper(data)
  const { settings: set, assets, sections } = paper
  const h = { ...paper.header, grade: gradeLabel(paper.header.grade, set.lang) }
  const words = WORDS[set.lang]
  const [pageW, pageH] = size === 'A4' ? [11906, 16838] : sizeOf(size).map((mm) => Math.round((mm * 1440) / 25.4))
  const margin = pageW < 10500 ? 700 : 1000
  const full = pageW - margin * 2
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
  const boxed = (rows, w = full, o = {}) => new Table({ width: { size: w, type: WidthType.DXA }, columnWidths: [w], rows: rows.map(([children, h]) => new TableRow({ ...(h && { height: { value: h, rule: HeightRule.EXACT } }), children: [cell(children, w, solid, o)] })) })
  // Room under a part of a question.
  const room = (p, indent) => {
    const n = lineCount(p.lines) || 8
    if (p.fill === 'axes') return [new Table({ width: { size: Math.round(width * 0.7), type: WidthType.DXA }, columnWidths: [Math.round(width * 0.7)], alignment: AlignmentType.CENTER, borders: { ...all(none), left: solid, bottom: solid }, rows: [new TableRow({ height: { value: n * 400, rule: HeightRule.EXACT }, children: [cell([], Math.round(width * 0.7), none, { borders: { ...all(none), left: solid, bottom: solid } })] })] }), para([])]
    if (p.fill === 'graph') { const w = Math.floor(width / 24); return [new Table({ width: { size: w * 24, type: WidthType.DXA }, columnWidths: Array(24).fill(w), rows: Array.from({ length: Math.max(3, Math.round((n * 400) / w)) }, () => new TableRow({ height: { value: w, rule: HeightRule.EXACT }, children: Array.from({ length: 24 }, () => new TableCell({ width: { size: w, type: WidthType.DXA }, children: [new Paragraph({ children: [] })] })) })) }), para([])] }
    return p.fill === 'box' ? [boxed([[[], n * 400]], width), para([])] : lines(p.lines, width, indent)
  }
  const line = (v, o) => (v ? [para([run(v, o)], center)] : [])
  const names = (a, b, size) => [...line(a, { bold: true, size }), ...line(b, { size: 20 })]
  if (set.style === 'adv') {
    const more = Boolean(h.reading || h.marks || (h.part && h.time))
    const middle = { verticalAlign: VerticalAlign.CENTER }
    const no = (v) => (v ? [v, h.paperNo].filter(Boolean).join(' ') : '')
    top.push(para([run(`(${words.rights})`, { size: 16 })], center))
    top.push(table([full], [[cell(names(h.school, h.school2, 30), full, solid)], [cell(names([h.exam, !more && h.grade].filter(Boolean).join(' – '), h.exam2, 24), full, solid, { shading: { type: ShadingType.CLEAR, fill: 'E4E4E4', color: 'auto' } })]], solid), para([], { spacing: { after: 0 } }))
    // The subject, the code in boxes of its own, then the part or the time. Empty cells keep them apart.
    const twice = { style: BorderStyle.DOUBLE, size: 8, color: '000000' }
    const boxes = codeBoxes(h.code)
    const one = 620
    const space = 160
    const side = Math.floor((full - boxes.length * one - space * 2) / 2)
    top.push(table([side, space, ...boxes.map(() => one), space, side], [[
      cell(names(no(h.subject), no(h.subject2), 24), side, solid, middle), cell([], space),
      ...boxes.map((b) => cell([para([run(b, { bold: true, size: 30 })], center)], one, twice, { ...middle, margins: { top: 60, bottom: 60, left: 0, right: 0 } })),
      cell([], space), h.part ? cell(line(h.part, { bold: true, size: 26, underline: {} }), side, none, middle) : cell(names(h.time, h.time2, 22), side, solid, middle)]]), para([], { spacing: { after: 0 } }))
    const second = more ? [h.grade, h.part && h.time, h.marks && `${words.marks}: ${h.marks}`].filter(Boolean) : []
    const last = more && h.reading ? [`${words.reading} : ${h.reading}`] : []
    const cells = [...second, ...last]
    const each = Math.floor(full / Math.max(1, cells.length))
    if (cells.length) top.push(table(cells.map(() => each), [cells.map((x) => (last.includes(x) ? cell(line(x, { bold: true, color: 'FFFFFF' }), each, solid, { ...middle, shading: { type: ShadingType.CLEAR, fill: '000000', color: 'auto' } }) : cell(line(x, { bold: true }), each, solid, middle)))], solid), para([]))
  } else if (TERM.includes(set.style)) {
    if (set.style === 'board') top.push(para([run(words.rights, { size: 16 })], center))
    top.push(table([full], [[cell(names(h.school, h.school2, 30), full, solid)], [cell([...names(h.exam, h.exam2, 24), ...line(h.grade, { bold: true })], full, solid)]], solid))
    const side = Math.round(full * 0.36)
    const no = (v) => (v ? [v, h.paperNo].filter(Boolean).join(' ') : '')
    top.push(table([side, full - side * 2, side], [[cell(names(no(h.subject), no(h.subject2), 24), side, solid), cell(line(set.style === 'model' ? '' : h.code, { bold: true, size: 26 }), full - side * 2, solid, { verticalAlign: VerticalAlign.CENTER }), cell([...names(h.time, h.time2, 22), ...line(h.marks && `${words.marks}: ${h.marks}`), ...line(h.by && `${words.by}: ${h.by}`)], side, solid)]], solid))
    if (h.reading) top.push(para([run(`${words.reading} : `), run(h.reading, { bold: true })], { alignment: AlignmentType.RIGHT }))
    top.push(para([]))
  } else if (set.style === 'exam') {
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
  // A heading made of boxes: what stands side by side on the page goes into one row, in the same order.
  if (set.room) {
    const heads = paper.decor.filter((d) => !d.page && d.y < 50 + set.room && (d.kind === 'image' ? assets[d.asset] : ['text', 'box'].includes(d.kind) && fillHead(d.text, paper).trim())).sort((a, b) => a.y - b.y)
    const rows = []
    for (const d of heads) { const r = rows.at(-1); if (r && d.y < r.y + 14) r.list.push(d); else rows.push({ y: d.y, list: [d] }) }
    for (const { list } of rows) {
      list.sort((a, b) => a.x - b.x)
      const all = list.reduce((n, d) => n + d.w, 0)
      const wide = list.length > 1 ? list.map((d) => Math.round((full * d.w) / all)) : [full]
      const inside = (d, w) => (d.kind === 'image' ? picture({ asset: d.asset, w: Math.min(100, Math.round((d.w / 678) * 100 * (full / w))) }, w, center) : fillHead(d.text, paper).split('\n').map((t) => para([run(t, { bold: !d.light, size: Math.round((d.size || 14) * 1.5) })], { alignment: { left: AlignmentType.LEFT, right: AlignmentType.RIGHT }[d.align] || AlignmentType.CENTER })))
      if (list.length > 1 || list[0].line) top.push(table(wide, [list.map((d, i) => cell(inside(d, wide[i]), wide[i], d.line ? solid : none, { verticalAlign: VerticalAlign.CENTER }))]), para([]))
      else top.push(...inside(list[0], full))
    }
  }
  if (set.name) top.push(para([run(`${words.name}: ${'.'.repeat(50)}   ${words.index}: ${'.'.repeat(24)}`)]))
  if (h.topic) top.push(para([run(h.topic, { bold: true, size: 28 })], center))
  const notes = paper.instructions.filter((x) => x.trim())
  if (set.cover) {
    const w = [Math.round(full * 0.54), full - Math.round(full * 0.54)]
    const inner = w[1] - 240
    const thirds = [Math.round(inner * 0.24), Math.round(inner * 0.44), inner - Math.round(inner * 0.24) - Math.round(inner * 0.44)]
    const halves = [Math.round(inner * 0.6), inner - Math.round(inner * 0.6)]
    const c = (v, x, bold) => cell([para([run(v, { bold, size: 19 })], { ...center, spacing: { after: 0 } })], x, solid)
    const pairs = (title, list) => [para([run(title, { bold: true })], { ...center, spacing: { before: 120, after: 60 } }), table(halves, list.map((x) => [c(x, halves[0]), c('', halves[1])]), solid)]
    top.push(table(w, [[
      cell([para([run(words.important, { bold: true })]), ...notes.map((n) => para([run('*  '), ...rich(n)], { indent: { left: 300, hanging: 300 } }))], w[0], solid),
      cell([para([run(words.examiner, { bold: true })], center), table(thirds, [[words.part, words.qno, words.marks].map((x, i) => c(x, thirds[i], true)), ...coverParts(paper).flatMap((p) => p.rows.map((r, i) => [c(i ? '' : p.part, thirds[0], true), c(r, thirds[1]), c('', thirds[2])])), [c('', thirds[0]), c(words.total, thirds[1], true), c('', thirds[2])]], solid), ...pairs(words.final, [words.digits, words.letters]), ...pairs(words.sign, words.signers), para([])], w[1], none),
    ]]), para([new PageBreak()]))
  } else if (notes.length) top.push(table([full], [[cell([para([run(words.instructions, { bold: true })]), ...notes.map((n) => para([run('*  '), ...rich(n)], { indent: { left: 300, hanging: 300 } }))], full, solid)]], solid), para([]))

  // ---- questions ----
  const starts = startNumbers(paper)
  const body = []
  if (scheme) {
    body.push(para([run(words.scheme, { bold: true, size: 32 })], { ...center, spacing: { before: 120, after: 160 } }))
    const special = paper.scheme.notes.split('\n').filter((x) => x.trim())
    if (special.length) body.push(para([run(words.special, { bold: true })]), ...special.map((x) => para([run('•  '), ...rich(x)], { indent: { left: 440, hanging: 300 } })))
    const rows = schemeRows(paper)
    const left = (level) => 440 + level * 460
    rows.forEach((r, i) => {
      const at = left(r.level || 0)
      if (r.k === 'heading') body.push(para([run(`${r.label} `, { bold: true }), ...rich(r.text, { bold: true }), run(mark(r.marks), { bold: true })], { spacing: { before: 220, after: 120 }, keepNext: true }))
      else if (r.k === 'label') body.push(para([run(r.text, { bold: true })], { keepNext: true }))
      else if (r.k === 'grid') {
        const n = Math.ceil(r.cells.length / 4); const w = Math.floor(width / 8)
        body.push(table(Array(8).fill(w), [Array.from({ length: 8 }, (_, c) => cell([para([run(c % 2 ? words.ans : words.qno, { bold: true, size: 18 })], center)], w, solid)), ...Array.from({ length: n }, (_, y) => Array.from({ length: 8 }, (_, c) => { const x = r.cells[Math.floor(c / 2) * n + y]; return cell(x ? [para([run(c % 2 ? x[1] || '–' : `${x[0]}.`, { bold: c % 2 === 1 })], center)] : [], w, solid) }))], solid), para([]))
      } else if (r.k === 'each') body.push(para([run(r.text, { bold: true })], { alignment: AlignmentType.RIGHT }))
      else if (r.k === 'aim' || r.k === 'note') body.push(para([run(`${r.label} : `, { bold: true }), ...rich(r.text)], { keepNext: r.k === 'aim' }))
      else if (r.k === 'list') body.push(para([run(`${r.label} :`, { bold: true })], { keepNext: true }), ...r.items.map((x) => para([run('➤  '), ...rich(x)], { indent: { left: 740, hanging: 300 } })))
      else if (r.k === 'ask') body.push(para([run(`${r.label}\t`, { bold: true }), ...rich(r.text, { bold: true }), ...(r.ans ? rich(r.ans) : []), run(mark(r.marks), { bold: true })], { ...hang(at), keepNext: Boolean(r.keep) }))
      else if (r.k === 'ans') body.push(para(rich(r.text), { indent: { left: at } }))
      else if (r.k === 'image') body.push(...picture(r.image, width, center))
      else if (r.k === 'point' && rows[i - 1]?.k !== 'point') {
        const run1 = rows.slice(i, rows.slice(i).findIndex((x) => x.k !== 'point') < 0 ? undefined : i + rows.slice(i).findIndex((x) => x.k !== 'point'))
        const w = [Math.round(width * 0.84), Math.round(width * 0.16)]
        body.push(table(w, run1.map((x) => [cell(x.text.split('\n').map((v) => para(rich(v))), w[0], solid), cell([para([run(x.marks, { bold: true })], center)], w[1], solid)]), solid), para([]))
      }
    })
  } else sections.forEach((s, si) => {
    if (s.type !== 'free' || s.title?.trim()) body.push(para([run(sectionLabel(paper, si) && `${sectionLabel(paper, si)} `, { bold: true }), ...rich(s.title, { bold: true }), run(set.unit ? '' : mark(s.marks), { bold: true })], { spacing: { before: 200, after: 120 }, keepNext: true, pageBreakBefore: Boolean(s.newPage) }))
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
      else if (kind === 'omr') { const five = set.style === 'exam' || TERM.includes(set.style) ? '①  ②  ③  ④  ⑤' : '①  ②  ③  ④'; const rows = Math.ceil(n / 4); const w = Math.floor(width / 4); body.push(table(Array(4).fill(w), Array.from({ length: rows }, (_, r) => Array.from({ length: 4 }, (_, k) => { const x = k * rows + r + 1; return cell(x <= n ? [para([run(`${x}.  ${five}`)])] : [], w) })))) }
      else if (kind) body.push(...lines(n))
      if (set.unit && s.marks) body.push(para([run(`(${s.marks})`)], { alignment: AlignmentType.RIGHT }))
    }
    if (s.type === 'match') {
      const a = shuffledAnswers(s.questions)
      const w = [0.44, 0.2, 0.36].map((x) => Math.round(width * x))
      if (s.questions.length) body.push(table(w, s.questions.map((q, i) => [cell([para([run(`${questionLabel(paper, starts[si], i, s)} `), ...rich(q.text)]), ...picture(q.image, w[0])], w[0]), cell([para([run('•          •')], center)], w[1]), cell([para(rich(a[i]))], w[2])])))
      finish()
      return
    }
    if (s.type === 'pair') {
      const w = [0.08, 0.46, 0.46].map((x) => Math.round(width * x))
      body.push(table(w, [[cell([], w[0], solid), ...PAIR_HEAD[set.lang].map((x, c) => cell([para([run(x, { bold: true })], center)], w[c + 1], solid))], ...s.questions.map((q, i) => [cell([para([run(questionLabel(paper, starts[si], i, s), { bold: true })])], w[0], solid), cell([para(rich(q.text))], w[1], solid), cell([para(rich(q.answer))], w[2], solid)])], solid), para([]))
      finish()
      return
    }
    s.questions.forEach((q, i) => {
      const out = []
      const either = eitherLine(paper, starts[si], i, s)
      if (either) out.push(para([run(either, { bold: true })], { ...center, keepNext: true }))
      const beside = q.image && q.image.side !== 'below' && set.cols === 1 && image(assets[q.image.asset], 10)
      const share = beside ? Math.min(60, Number(q.image.w) || 40) / 100 : 0
      const w = Math.round(width * (1 - share))
      out.push(para([run(`${questionLabel(paper, starts[si], i, s)}\t`, { bold: !set.unit }), ...rich(q.text), ...(q.choices ? [run('\t( '), ...rich(q.choices), run(' )')] : []), ...(s.type === 'short' && s.inline ? [run(' \t')] : []), run((s.type === 'tf' ? '   (......)' : '') + mark(q.marks))], { ...hang(440), ...((q.choices || s.inline) && { tabStops: [{ type: TabStopType.LEFT, position: 440 }, s.inline ? { type: TabStopType.RIGHT, position: Math.round(w), leader: 'dot' } : { type: TabStopType.LEFT, position: Math.round(w * 0.62) }] }), keepNext: Boolean(q.options || q.parts?.length || q.image) }))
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
        body.push(para([run(`${partLabel(k)}\t`), ...rich(part.text), run(mark(part.marks))], hang(880)), ...picture(part.image, width, center), ...room(part, 880))
        for (const [m, sub] of part.subs.entries()) body.push(para([run(`${subLabel(m)}\t`), ...rich(sub.text), run(mark(sub.marks))], hang(1360)), ...picture(sub.image, width, center), ...room(sub, 1360), ...sub.items.flatMap((t, x) => [para([run(`${itemLabel(x)}\t`), ...rich(t.text)], hang(1800)), ...lines(t.lines, width, 1800)]))
      }
      body.push(para([], { spacing: { after: 40 } }))
    })
    finish()
  })

  if (!scheme && TERM.includes(set.style) && sections.length) body.push(para([run(set.style === 'model' ? words.luck : '*  *  *', { bold: true })], center))
  const key = set.key ? sections.flatMap((s, si) => (s.type === 'mcq' ? s.questions.map((q, i) => `${starts[si] + i}. ${q.correct ? `(${q.correct})` : '–'}`) : [])) : []
  if (key.length) body.push(para([new PageBreak(), run(words.key, { bold: true, size: 30 })]), ...Array.from({ length: Math.ceil(key.length / 5) }, (_, i) => para([run(key.slice(i * 5, i * 5 + 5).join('\t'))], { tabStops: [1, 2, 3, 4].map((n) => ({ type: TabStopType.LEFT, position: n * Math.floor(width / 5) })) })))

  const border = { style: BorderStyle.SINGLE, size: 8, space: 14, color: '000000' }
  const page = { ...(set.page > 1 && { pageNumbers: { start: set.page } }), size: { width: pageW, height: pageH }, margin: { top: margin, bottom: margin, left: margin, right: margin }, ...(['exam', 'unit', 'kids', ...TERM].includes(set.style) && { borders: { pageBorderTop: border, pageBorderBottom: border, pageBorderLeft: border, pageBorderRight: border } }) }
  const footers = { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ font: FONT, size: 18, children: ['- ', PageNumber.CURRENT, ' -'] })] })] }) }
  const headers = set.style === 'adv' && h.code ? { headers: { default: new Header({ children: [new Paragraph({ children: [new TextRun({ text: h.code, font: FONT, size: 18 })] })] }) } } : {}
  const doc = new Document({
    styles: { default: { document: { run: { font: FONT, size: Math.round(set.size * 1.6) } } } },
    sections: set.cols === 2
      ? [{ properties: { page }, ...headers, footers, children: top }, { properties: { page, type: SectionType.CONTINUOUS, column: { count: 2, space: gap, separate: true } }, footers, children: body }]
      : [{ properties: { page }, ...headers, footers, children: [...top, ...body] }],
  })
  return Packer.toBuffer(doc)
}
