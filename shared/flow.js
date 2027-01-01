// What a Word or PDF file holds, in one simple shape both readers give:
// blocks: { k: 'p', runs, align, label, level, big } or { k: 'table', rows: [[{ blocks, span }]] } or { k: 'page' }
// runs: { t, b, i, u, size, color, v: 'sub'|'sup' }, { pic, w, h (pt) }, { math } or { br: true }

// Old Sinhala fonts that draw Sinhala over English letters.
export const isFm = (font) => /^(?:[A-Z]{6}\+)?["']?(?:F[Mm][\s_-]?[A-Z]|DL[\s_-]\w)/.test(font || '')

export const plainOf = (runs) => runs.map((r) => (r.pic ? '' : r.math ? r.math : r.br ? '\n' : r.t || '')).join('')
const signs = (r) => (r.v && /^[\w+−–\-()=,.\s]{1,12}$/.test(r.t) && r.t.trim() ? `$${r.v === 'sub' ? '_' : '^'}{${r.t.trim().replace(/−|–/g, '-')}}$` : r.t)
const mark = (n) => `[Picture ${n}]`

// The text as a teacher would have typed it, for the question reader. Pictures leave a mark at their place.
export function flowText(blocks, pics = []) {
  const line = (b) => {
    const words = b.runs.map((r) => (r.pic ? ` ${mark(pics.indexOf(r.pic) + 1 || pics.push(r.pic))} ` : r.math ? ` $${r.math}$ ` : r.br ? '\n' : signs(r))).join('').replace(/\t/g, '   ')
    // A picture on its own belongs to what is above it.
    return ((b.label && words.trim() ? b.label + ' ' : '') + words).replace(/ *\n */g, '\n').trim()
  }
  const out = []
  for (const b of blocks) {
    if (b.k === 'p') out.push(line(b))
    else if (b.k === 'table') for (const row of b.rows) {
      const cells = row.map((c) => flowText(c.blocks, pics)).filter(Boolean)
      if (cells.every((c) => !c.includes('\n'))) out.push(cells.join('   ')); else out.push(...cells)
    }
  }
  return out.filter(Boolean).join('\n')
}
const MARK = /\s*\[Picture (\d+)\]\s*/g

// The marks in the questions become real pictures. take(n) gives { asset, w } for a picture, or nothing when it cannot be used.
export function placePictures(sections, take) {
  const clear = (x) => (typeof x === 'string' ? x.replace(MARK, ' ').trim() : x)
  const own = (x, keep = true) => {
    let image
    const see = (v) => { for (const m of String(v || '').matchAll(MARK)) image ||= take(Number(m[1])) }
    see(x.text); x.options?.forEach(see); if (keep) see(x.ans)
    return { ...x, text: clear(x.text), ...(x.options && { options: x.options.map(clear) }), ...(x.ans && { ans: clear(x.ans) }), ...(image && !x.image && { image }) }
  }
  return sections.map((s) => ({ ...s, title: clear(s.title), questions: s.questions.map((q) => {
    const parts = q.parts?.map((p) => ({ ...own(p), ...(p.subs && { subs: p.subs.map((u) => ({ ...own(u), ...(u.items && { items: u.items.map((t) => own(t)) }) })) }) }))
    return { ...own(q), ...(parts && { parts }) }
  }) }))
}
