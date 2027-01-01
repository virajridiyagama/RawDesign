// A PDF only says where each piece of text stands. This puts the pieces back into lines and paragraphs.
// pieces: { t, x, y (from the top, at the foot of the letters), w, size, b, i, font }   pics: { pic, x, y, w, h }   all in points
const mid = (list) => { const s = [...list].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] || 0 }

const same = (a, b) => ['b', 'i', 'size', 'v', 'color', 'd'].every((k) => a[k] === b[k])

// Sinhala kept in the order it was drawn: the sign ෙ stands before its letter there, and after it in real text.
export const drawnOrder = (s) => (s.match(/(?:^|[\s(.,"'])[ෙෛ][\u0D9A-\u0DC6]/g) || []).length > 1
export const orderSinhala = (s) => s.replace(/(ෙ{1,2}|ෛ)([\u0D9A-\u0DC6](?:\u0DCA\u200d?[\u0D9A-\u0DC6])*)/g, (_, v, c) => c + (v === 'ෙෙ' ? 'ෛ' : v)).normalize('NFC')
// How far Sinhala text can be trusted: false when letters are missing or stand where none can.
export const broken = (s) => { const all = (s.match(/[\u0D80-\u0DFF]/g) || []).length; const bad = (s.match(/[\u0000\ufffd\ue000-\uf8ff]|(?:^|\s)[\u0DCA-\u0DDF]/g) || []).length; return bad > 2 && bad > all * 0.01 }

function linesOf(pieces) {
  const lines = []
  for (const p of [...pieces].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const off = (l) => Math.abs(l.y - p.y); const alike = (l) => Math.min(l.size, p.size) > 0.82 * Math.max(l.size, p.size)
    const line = lines.findLast((l) => off(l) < 1 || (alike(l) && off(l) < 0.3 * l.size))
    if (line) { line.pieces.push(p); const weight = p.size * p.t.length; if (weight > line.weight) Object.assign(line, { weight, y: p.y, size: p.size }) } else lines.push({ y: p.y, size: p.size, weight: p.size * p.t.length, pieces: [p] })
  }
  // Small raised or lowered letters go back to the word they touch.
  for (const small of lines) small.pieces = small.pieces.filter((p) => {
    const home = lines.find((l) => l !== small && p.size < 0.82 * l.size && Math.abs(l.y - p.y) < 0.55 * l.size && l.pieces.some((q) => q.size > p.size && [p.x - q.x - q.w, q.x - p.x - p.w].some((gap) => gap > -0.3 * l.size && gap < 0.4 * l.size)))
    if (home) home.pieces.push(p)
    return !home
  })
  return lines.filter((l) => l.pieces.length).sort((a, b) => a.y - b.y).map((l) => {
    const list = l.pieces.sort((a, b) => a.x - b.x); const runs = []; const spans = []; let end = null
    for (const p of list) {
      const gap = end === null ? 0 : p.x - end
      const last = runs.at(-1); const ends = /\s$/.test(last?.t || ' ')
      const space = gap > 1.8 * l.size ? '\t' : (p.sp || gap > 0.18 * l.size) && !ends && !/^\s/.test(p.t) ? ' ' : ''
      const off = l.y - p.y; const v = p.size < 0.82 * l.size && Math.abs(off) > 0.08 * l.size ? (off > 0 ? 'sup' : 'sub') : undefined
      const is = { b: p.b || undefined, i: p.i || undefined, size: Math.round(p.size * 2) / 2, v, color: p.color, d: p.drawn }
      if (last && same(last, is)) last.t += space + p.t
      else { if (space && last) last.t += space; runs.push({ t: p.t, ...is }) }
      if (space === '\t' || !spans.length) spans.push([p.x, p.x + p.w]); else spans.at(-1)[1] = Math.max(spans.at(-1)[1], p.x + p.w)
      end = Math.max(end ?? -Infinity, p.x + p.w)
    }
    runs[0].t = runs[0].t.replace(/^\s+/, '')
    for (const r of runs) { if (r.d) r.t = orderSinhala(r.t); delete r.d }
    return { y: l.y, size: l.size, x: list[0].x, end, runs, spans, text: runs.map((r) => r.t).join('') }
  }).filter((l) => l.text.trim())
}

// Two columns read one after the other. A line that crosses the middle ends the columns above it.
function inOrder(pieces, width) {
  const lines = linesOf(pieces)
  let best = null
  for (let x = width * 0.4; x <= width * 0.6; x += width * 0.02) {
    const cross = new Set(lines.filter((l) => l.spans.some(([from, to]) => from < x - 3 && to > x + 3)))
    const left = lines.filter((l) => !cross.has(l) && l.x < x).length; const right = lines.filter((l) => !cross.has(l) && l.end > x).length
    if (left > 7 && right > 7 && cross.size <= lines.length * 0.12 && (!best || cross.size < best.cross.size)) best = { x, cross }
  }
  // Answers set out in two columns look the same but have gaps on a few lines only; both halves of a real page start new lines all the way down.
  if (!best) return [lines]
  const starts = lines.flatMap((l) => l.spans.filter(([from]) => from >= best.x - 3).slice(0, 1).map(([from]) => Math.round(from / 4)))
  const count = {}; for (const v of starts) count[v] = (count[v] || 0) + 1
  if (starts.length < lines.length * 0.35 || Math.max(...Object.values(count)) < starts.length * 0.3) return [lines]
  const out = []; let band = []
  const flush = () => { if (band.length) out.push(linesOf(band.filter((p) => p.x < best.x)), linesOf(band.filter((p) => p.x >= best.x))); band = [] }
  const bars = [...best.cross].sort((a, b) => a.y - b.y)
  for (const p of [...pieces].sort((a, b) => a.y - b.y)) {
    while (bars.length && p.y > bars[0].y + 1) { flush(); out.push([bars.shift()]) }
    if (!bars.length || p.y < bars[0].y - bars[0].size * 0.5) band.push(p)
  }
  flush(); bars.forEach((b) => out.push([b]))
  return out.filter((x) => x.length)
}

const STARTS = /^\s*(?:\(?(?:\d{1,3}|[A-Za-z]|[ivxIVX]{1,4}|[අ-ඎ])[).]\s|\(\S{1,3}\)|[•●▪○–-]\s|(?:පිළිතුර|උත්තරය|answer|ans|ප්‍රශ්නය?|question)\b)/i
const number = /^[\s–—-]*(?:(?:page|පිටුව)\s*)?\d{1,3}(?:\s*(?:of|\/)\s*\d{1,3})?[\s–—-]*$/i

// pages: [{ width, height, pieces, pics }]
export function pagesToBlocks(pages, { clean = true } = {}) {
  const edge = new Map(); const key = (l) => l.text.replace(/\d+/g, '#').replace(/\s+/g, ' ').trim()
  const sets = pages.map((p) => inOrder(p.pieces, p.width))
  const atEdge = (l, p) => l.y < p.height * 0.08 || l.y > p.height * 0.93
  sets.forEach((cols, i) => new Set(cols.flat().filter((l) => atEdge(l, pages[i])).map(key)).forEach((k) => edge.set(k, (edge.get(k) || 0) + 1)))
  const out = []
  pages.forEach((page, n) => {
    if (n) out.push({ k: 'page' })
    const pics = [...(page.pics || [])].sort((a, b) => a.y - b.y)
    for (const col of sets[n]) {
      const lines = col.filter((l) => !(clean && atEdge(l, page) && (number.test(l.text) || (edge.get(key(l)) >= 3))))
      if (!lines.length) continue
      const right = Math.max(...lines.map((l) => l.end)); const left = Math.min(...lines.map((l) => l.x)); const wide = right - left
      const gaps = lines.slice(1).map((l, i) => (l.y - lines[i].y) / l.size).filter((g) => g > 0.8 && g < 2.2); const usual = mid(gaps) || 1.3
      let open = null
      lines.forEach((l, i) => {
        while (pics.length && pics[0].y + pics[0].h / 2 < l.y && pics[0].x < right) { const p = pics.shift(); out.push({ k: 'p', runs: [{ pic: p.pic, w: p.w, h: p.h }] }); open = null }
        const before = lines[i - 1]
        const on = open && before && (l.y - before.y) / l.size < usual * 1.25 && Math.abs(before.size - l.size) < 1 && before.end > right - wide * 0.12 && !STARTS.test(l.text) && !/\t/.test(l.text)
        if (on) { const a = open.runs.at(-1); const r = structuredClone(l.runs); if (!/\s$/.test(a.t)) a.t += ' '; if (same(a, r[0])) a.t += r.shift().t; open.runs.push(...r); return }
        const centre = Math.abs((l.x + l.end) / 2 - page.width / 2) < 12 && l.x > left + wide * 0.08 && !STARTS.test(l.text)
        open = { k: 'p', runs: structuredClone(l.runs), ...(centre && { align: 'center' }), ...(!centre && l.x - left > 8 && { indent: Math.round(l.x - left) }) }
        out.push(open)
      })
    }
    for (const p of pics) out.push({ k: 'p', runs: [{ pic: p.pic, w: p.w, h: p.h }] })
  })
  return out
}
