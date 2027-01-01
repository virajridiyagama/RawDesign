// Reads a Word file (.docx) where it is: nothing is sent anywhere. Works in a browser and in Node.
import { isFm } from './flow.js'

const problem = (code) => Object.assign(new Error(code), { code })

// ---- the zip around it ----
export async function unzip(bytes, most = 120e6) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let end = bytes.length - 22
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--
  if (end < 0) throw problem('notzip')
  const files = new Map(); let at = v.getUint32(end + 16, true)
  for (let i = v.getUint16(end + 10, true); i > 0 && at + 46 <= bytes.length && v.getUint32(at, true) === 0x02014b50; i--) {
    const [how, size, full, n, x, c, start] = [v.getUint16(at + 10, true), v.getUint32(at + 20, true), v.getUint32(at + 24, true), v.getUint16(at + 28, true), v.getUint16(at + 30, true), v.getUint16(at + 32, true), v.getUint32(at + 42, true)]
    files.set(new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + n)), { how, size, full, start })
    at += 46 + n + x + c
  }
  let total = 0
  return {
    names: [...files.keys()],
    async read(name) {
      const f = files.get(name)
      if (!f) return null
      if ((total += f.full) > most) throw problem('big')
      const from = f.start + 30 + v.getUint16(f.start + 26, true) + v.getUint16(f.start + 28, true)
      const raw = bytes.subarray(from, from + f.size)
      if (!f.how) return raw
      if (f.how !== 8) throw problem('notzip')
      // Stops by itself when a small file pretends to be small and grows without end.
      const reader = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
      const parts = []; let n = 0
      for (;;) { const { done, value } = await reader.read(); if (done) break; n += value.length; if (n > most) { reader.cancel(); throw problem('big') } parts.push(value) }
      const out = new Uint8Array(n); let i = 0
      for (const p of parts) { out.set(p, i); i += p.length }
      return out
    },
  }
}

// ---- xml ----
const ENTITY = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" }
const plain = (s) => s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, x, d, n) => (x || d ? String.fromCodePoint(Math.min(0x10ffff, parseInt(x || d, x ? 16 : 10)) || 32) : ENTITY[n] ?? all))
export function xml(text) {
  const root = { n: '', a: {}, c: [] }; const open = [root]
  for (const m of text.matchAll(/<!--[\s\S]*?-->|<[?!][^>]*>|<(\/?)([\w:.-]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)/g)) {
    const [, close, name, attrs, single, words] = m; const top = open.at(-1)
    if (words !== undefined) { top.c.push(plain(words)); continue }
    if (!name) continue
    if (close) { if (open.length > 1) open.pop(); continue }
    const a = {}
    for (const [, k, x, y] of attrs.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) a[k] = plain(x ?? y)
    const node = { n: name, a, c: [] }; top.c.push(node)
    if (!single) open.push(node)
  }
  return root
}
const kid = (x, n) => x?.c.find((k) => k.n === n)
const val = (x, n) => kid(x, n)?.a['w:val']
const isOn = (x, n) => { const k = kid(x, n); return k ? !/^(?:0|false|none|off)$/.test(k.a['w:val'] ?? '1') : undefined }
const textOf = (x) => (typeof x === 'string' ? x : x.c.map(textOf).join(''))
const find = (x, n) => { for (const k of x.c) { if (typeof k === 'string') continue; if (k.n === n) return k; const f = find(k, n); if (f) return f } return null }

// ---- Word's equations, in the small markup the papers use ----
function tex(x) {
  if (typeof x === 'string') return ''
  const go = (n) => { const k = kid(x, n); return k ? k.c.map(tex).join('') : '' }
  switch (x.n) {
    case 'm:t': return textOf(x).replace(/−/g, '-')
    case 'm:f': return `\\frac{${go('m:num')}}{${go('m:den')}}`
    case 'm:sSup': return `${go('m:e')}^{${go('m:sup')}}`
    case 'm:sSub': return `${go('m:e')}_{${go('m:sub')}}`
    case 'm:sSubSup': return `${go('m:e')}_{${go('m:sub')}}^{${go('m:sup')}}`
    case 'm:rad': return `\\sqrt{${go('m:e')}}`
    case 'm:d': { const p = kid(x, 'm:dPr'); const ch = (n, or) => kid(p, n)?.a['m:val'] ?? or; return ch('m:begChr', '(') + x.c.filter((k) => k.n === 'm:e').map((k) => k.c.map(tex).join('')).join(',') + ch('m:endChr', ')') }
    case 'm:nary': return `${kid(kid(x, 'm:naryPr'), 'm:chr')?.a['m:val'] ?? '∫'}_{${go('m:sub')}}^{${go('m:sup')}}${go('m:e')}`
    default: return /Pr$/.test(x.n) ? '' : x.c.map(tex).join('')
  }
}

// ---- list numbers ----
const ROMAN = [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]
const roman = (n) => { let out = ''; for (const [v, s] of ROMAN) while (n >= v) { out += s; n -= v } return out }
const letter = (n) => String.fromCharCode(97 + ((n - 1) % 26)).repeat(Math.ceil(n / 26))
const FORMAT = { decimalZero: (n) => String(n).padStart(2, '0'), lowerLetter: letter, upperLetter: (n) => letter(n).toUpperCase(), lowerRoman: roman, upperRoman: (n) => roman(n).toUpperCase() }
function numbering(root) {
  const lists = new Map(); const nums = new Map(); const counts = new Map()
  const levels = (x) => Object.fromEntries(x.c.filter((k) => k.n === 'w:lvl').map((l) => [l.a['w:ilvl'], { start: Number(val(l, 'w:start') ?? 1), how: val(l, 'w:numFmt') || 'decimal', text: val(l, 'w:lvlText') ?? '' }]))
  for (const x of kid(root, 'w:numbering')?.c || []) {
    if (x.n === 'w:abstractNum') lists.set(x.a['w:abstractNumId'], levels(x))
    if (x.n === 'w:num') {
      const own = {}
      for (const o of x.c.filter((k) => k.n === 'w:lvlOverride')) { Object.assign(own, levels(o)); const s = val(o, 'w:startOverride'); if (s !== undefined) own['s' + o.a['w:ilvl']] = Number(s) }
      nums.set(x.a['w:numId'], { list: val(x, 'w:abstractNumId'), own })
    }
  }
  return (id, level) => {
    const num = nums.get(id); const base = lists.get(num?.list)
    if (!base) return ''
    const at = (l) => num.own[l] || base[l] || { start: 1, how: 'decimal', text: '' }
    // A list that starts again counts for itself; the others share the count of their pattern.
    const key = Object.keys(num.own).length ? 'n' + id : 'a' + num.list
    const now = counts.get(key) || counts.set(key, {}).get(key)
    const first = (l) => num.own['s' + l] ?? at(l).start
    now[level] = (now[level] ?? first(level) - 1) + 1
    for (const k of Object.keys(now)) if (Number(k) > level) delete now[k]
    if (at(level).how === 'bullet') return '•'
    if (at(level).how === 'none') return ''
    return at(level).text.replace(/%(\d)/g, (_, d) => { const l = Number(d) - 1; const n = now[l] ?? (now[l] = first(l)); return (FORMAT[at(l).how] || String)(n) })
  }
}

const SYMBOL = 'αβχδεφγηιϕκλμνοπθρστυϖωξψζ'; const LATIN = 'abcdefghijklmnopqrstuvwxyz'
const sym = (font, code) => {
  const c = parseInt(code, 16) & 0xff
  if (/wingdings/i.test(font)) return { 0xfc: '✓', 0xfb: '✗', 0xe0: '→', 0xa8: '□', 0x6f: '□', 0xa7: '▪', 0x6c: '●' }[c] || '•'
  if (!/symbol/i.test(font)) return String.fromCharCode(parseInt(code, 16) || 32)
  const s = String.fromCharCode(c); const i = LATIN.indexOf(s)
  return i >= 0 ? SYMBOL[i] : { D: 'Δ', W: 'Ω', S: 'Σ', F: 'Φ', Q: 'Θ', L: 'Λ', P: 'Π', '\xb0': '°', '\xb1': '±', '\xb4': '×', '\xb8': '÷', '\xa3': '≤', '\xb3': '≥', '\xb9': '≠', '\xbb': '≈', '\xa5': '∞', '\xae': '→', '\xd6': '√', '\xd0': '∠', '\\': '∴' }[s] || s
}
const pt = (emu) => Math.round(Number(emu) / 12700) || 0

// fm(text) turns the letters of old Sinhala fonts into Unicode.
export async function readDocx(bytes, fm = (x) => x) {
  const zip = await unzip(bytes)
  const get = async (name) => { const b = await zip.read(name); return b ? xml(new TextDecoder().decode(b)) : null }
  const main = zip.names.includes('word/document.xml') ? 'word/document.xml' : zip.names.find((n) => /^word\/document\d*\.xml$/.test(n))
  if (!main) throw problem('notdocx')
  const [doc, styleRoot, listRoot, links] = await Promise.all([get(main), get('word/styles.xml'), get('word/numbering.xml'), get(main.replace('word/', 'word/_rels/') + '.rels')])
  const target = Object.fromEntries((kid(links, 'Relationships')?.c || []).filter((x) => x.n).map((x) => [x.a.Id, x.a.Target]))
  const styles = new Map((kid(styleRoot, 'w:styles')?.c || []).filter((x) => x.n === 'w:style').map((x) => [x.a['w:styleId'], x]))
  const label = numbering(listRoot || xml(''))
  const pictures = new Map(); let skipped = 0; let old = false

  const look = (r) => {
    if (!r) return {}
    const f = kid(r, 'w:rFonts')?.a || {}; const out = {}
    const set = (k, v) => { if (v !== undefined) out[k] = v }
    set('b', isOn(r, 'w:b')); set('i', isOn(r, 'w:i')); set('u', isOn(r, 'w:u')); set('hide', isOn(r, 'w:vanish'))
    set('font', f['w:ascii'] || f['w:hAnsi'] || undefined)
    const size = Number(val(r, 'w:sz')); if (size) out.size = size / 2
    const color = val(r, 'w:color'); if (/^[0-9a-f]{6}$/i.test(color)) out.color = color
    const v = val(r, 'w:vertAlign'); if (v) out.v = v === 'subscript' ? 'sub' : v === 'superscript' ? 'sup' : undefined
    return out
  }
  const styled = new Map()
  const style = (id, depth = 0) => {
    if (!id || depth > 12 || !styles.has(id)) return { r: {}, p: {} }
    if (styled.has(id)) return styled.get(id)
    const x = styles.get(id); const base = style(val(x, 'w:basedOn'), depth + 1); const p = kid(x, 'w:pPr'); const num = kid(p, 'w:numPr')
    const level = Number(val(p, 'w:outlineLvl') ?? NaN)
    const out = { r: { ...base.r, ...look(kid(x, 'w:rPr')) }, p: { ...base.p, ...(val(p, 'w:jc') && { align: val(p, 'w:jc') }), ...(num && { num: val(num, 'w:numId'), lvl: val(num, 'w:ilvl') }), ...(level < 3 && { big: level + 1 }) } }
    styled.set(id, out); return out
  }
  const normal = [...styles.values()].find((x) => x.a['w:type'] === 'paragraph' && x.a['w:default'] === '1')?.a['w:styleId']
  const base = look(kid(kid(kid(kid(styleRoot, 'w:styles'), 'w:docDefaults'), 'w:rPrDefault'), 'w:rPr'))

  async function picture(id, w, h) {
    const to = target[id]
    if (!to || /^https?:/i.test(to)) { skipped++; return null }
    const name = to.startsWith('/') ? to.slice(1) : 'word/' + to.replace(/^\.\//, '')
    const type = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', webp: 'image/webp' }[name.split('.').pop().toLowerCase()]
    if (!type) { skipped++; return null } // drawings in Windows' own formats cannot be opened by a browser
    if (!pictures.has(name)) { const data = await zip.read(name); if (!data) return null; pictures.set(name, { id: name, type, bytes: data }) }
    return { pic: name, w, h }
  }

  // extra collects the text boxes met on the way: they follow their paragraph.
  async function runs(x, now, out, extra) {
    for (const k of x.c) {
      if (typeof k === 'string') continue
      if (k.n === 'w:r') {
        const own = kid(k, 'w:rPr'); const s = { ...now, ...style(val(own, 'w:rStyle')).r, ...look(own) }
        if (s.hide) continue
        const say = (t) => { const last = out.at(-1); const { hide, ...is } = s; if (last && last.t !== undefined && ['b', 'i', 'u', 'size', 'color', 'v', 'font'].every((q) => last[q] === is[q])) last.t += t; else out.push({ t, ...is }) }
        for (const y of k.c) {
          if (y.n === 'w:t') say(textOf(y))
          else if (y.n === 'w:tab' || y.n === 'w:ptab') say('\t')
          else if (y.n === 'w:noBreakHyphen') say('-')
          else if (y.n === 'w:sym') say(sym(y.a['w:font'], y.a['w:char']))
          else if (y.n === 'w:br') { if (y.a['w:type'] === 'page') extra.push({ k: 'page' }); else out.push({ br: true }) }
          else if (y.n === 'w:cr') out.push({ br: true })
          else if (['w:drawing', 'w:pict', 'w:object', 'mc:AlternateContent'].includes(y.n)) await drawing(y, out, extra)
        }
      } else if (k.n === 'm:oMath' || k.n === 'm:oMathPara') { const t = tex(k).replace(/\$/g, '').trim(); if (t) out.push({ math: t }) }
      else if (!['w:del', 'w:pPr', 'w:moveFrom'].includes(k.n)) await runs(k, now, out, extra)
    }
  }
  async function drawing(x, out, extra) {
    if (x.n === 'mc:AlternateContent') { const c = kid(x, 'mc:Choice') || kid(x, 'mc:Fallback'); for (const k of c?.c || []) if (k.n) await drawing(k, out, extra); return }
    const box = find(x, 'w:txbxContent')
    if (box) { extra.push(...await blocks(box)); return }
    const blip = find(x, 'a:blip') || find(x, 'v:imagedata')
    const size = find(x, 'wp:extent')?.a
    const css = find(x, 'v:shape')?.a.style || ''; const len = (k) => Number(css.match(new RegExp(`(?:^|;)\\s*${k}:([\\d.]+)pt`))?.[1]) || 0
    if (blip) { const p = await picture(blip.a['r:embed'] || blip.a['r:id'], size ? pt(size.cx) : len('width'), size ? pt(size.cy) : len('height')); if (p) out.push(p) }
    else if (x.n !== 'w:pict') skipped++ // a shape drawn in Word itself
  }
  async function blocks(x) {
    const out = []
    for (const k of x.c) {
      if (k.n === 'w:p') {
        const pr = kid(k, 'w:pPr'); const s = style(val(pr, 'w:pStyle') || normal); const num = kid(pr, 'w:numPr')
        const id = num ? val(num, 'w:numId') : s.p.num; const level = Number((num && val(num, 'w:ilvl')) ?? s.p.lvl ?? 0)
        const list = []; const extra = []
        await runs(k, { ...base, ...s.r }, list, extra)
        for (const r of list) if (r.t !== undefined && isFm(r.font)) { r.t = fm(r.t); old = true }
        if (isOn(pr, 'w:pageBreakBefore')) out.push({ k: 'page' })
        const words = list.some((r) => r.pic || r.math || r.t?.trim())
        const mark = id && id !== '0' && words ? label(id, level) : ''
        const align = val(pr, 'w:jc') || s.p.align
        out.push({ k: 'p', runs: list, ...(mark && { label: mark, level }), ...(align && { align: { end: 'right', start: 'left', both: 'justify' }[align] || align }), ...(s.p.big && { big: s.p.big }) }, ...extra)
      } else if (k.n === 'w:tbl') {
        const rows = []
        for (const r of k.c.filter((y) => y.n === 'w:tr')) {
          const row = []
          for (const c of r.c.flatMap((y) => (y.n === 'w:sdt' ? kid(y, 'w:sdtContent')?.c || [] : [y])).filter((y) => y.n === 'w:tc')) row.push({ blocks: await blocks(c), span: Number(val(kid(c, 'w:tcPr'), 'w:gridSpan')) || 1 })
          rows.push(row)
        }
        out.push({ k: 'table', rows })
      } else if (k.n && !/Pr$/.test(k.n) && k.n !== 'w:del') out.push(...await blocks(k))
    }
    return out
  }
  const body = kid(kid(doc, 'w:document'), 'w:body')
  if (!body) throw problem('notdocx')
  return { blocks: await blocks(body), pictures, skipped, fm: old }
}
