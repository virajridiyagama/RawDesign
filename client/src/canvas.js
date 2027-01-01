// Drawing helpers shared by every design template.
export const FONTS = {
  noto: '"Noto Sans Sinhala", sans-serif',
  gemunu: '"Gemunu Libre", "Noto Sans Sinhala", sans-serif',
  abhaya: '"Abhaya Libre", "Noto Sans Sinhala", serif',
  figtree: '"Figtree", "Noto Sans Sinhala", sans-serif',
  bricolage: '"Bricolage Grotesque", "Yaldevi", sans-serif',
  dmserif: '"DM Serif Display", "Abhaya Libre", serif',
  caveat: '"Caveat", "Noto Sans Sinhala", cursive',
  yaldevi: '"Yaldevi", "Noto Sans Sinhala", sans-serif',
  stick: '"Stick No Bills", "Noto Sans Sinhala", sans-serif',
  maname: '"Maname", "Noto Sans Sinhala", serif',
  playfair: '"Playfair Display", "Maname", serif',
  script: '"Great Vibes", "Maname", cursive',
  serif: '"Noto Serif Sinhala", "Noto Sans Sinhala", serif',
}

// Canvas does not wait for web fonts, so load them all before the first drawing.
let fonts
export const loadFonts = () => (fonts ||= Promise.allSettled(
  Object.values(FONTS).flatMap((f) => [400, 700].map((w) => document.fonts.load(`${w} 40px ${f.split(',')[0]}`, 'අ a'))),
))

// Runs fn while catching the text it would have drawn, so templates can be split into artwork and editable text.
let sink = null
export function collectText(fn) {
  const outer = sink
  sink = []
  try { fn(); return sink } finally { sink = outer }
}

// Wraps and shrinks text until it fits maxWidth and maxLines.
function fit(ctx, value, maxWidth, size, { bold = true, family = 'noto', maxLines = 3 }) {
  let lines
  for (; size > 14; size -= 4) {
    ctx.font = `${bold ? 700 : 400} ${size}px ${FONTS[family]}`
    lines = []
    let line = ''
    for (const word of value.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word
      if (line && ctx.measureText(next).width > maxWidth) { lines.push(line); line = word } else line = next
    }
    lines.push(line)
    if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxWidth)) break
  }
  const step = size * (family === 'noto' ? 1.45 : 1.22) // the display fonts sit tighter
  return { value, size, bold, family, lines, font: ctx.font, step, lead: (step - size) / 2, height: lines.length * step }
}

function paint(ctx, t, x, y, maxWidth, color, align) {
  if (sink) { sink.push({ ...t, x, y, maxWidth, color, align }); return }
  ctx.font = t.font
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'top'
  t.lines.forEach((l, i) => ctx.fillText(l, x, y + i * t.step, maxWidth))
}

// Draws one piece of text from y downwards. Returns the height used.
export function text(ctx, value, x, y, maxWidth, size, { color, align = 'center', ...opts } = {}) {
  if (!value) return 0
  const t = fit(ctx, value, maxWidth, size, opts)
  paint(ctx, t, x, y, maxWidth, color, align)
  return t.height
}

// Stacks several texts inside the box y0..y1, shrinking all of them together when they are too tall.
// items: [value, size, options]
export function block(ctx, items, x, y0, y1, maxWidth, { align = 'center', anchor = 'middle', gap = 6 } = {}) {
  const shown = items.filter(([v]) => v)
  if (!shown.length) return
  let set, total
  for (let k = 1; k > 0.2; k -= 0.06) {
    set = shown.map(([v, size, o]) => fit(ctx, v, maxWidth, size * k, o))
    total = set.reduce((a, t) => a + t.height, gap * (set.length - 1))
    if (total <= y1 - y0) break
  }
  let y = anchor === 'top' ? y0 : anchor === 'bottom' ? y1 - total : (y0 + y1 - total) / 2
  set.forEach((t, i) => { paint(ctx, t, x, y + t.lead, maxWidth, shown[i][2].color, align); y += t.height + gap })
}

export const rect = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h) }
export const disc = (ctx, color, x, y, r) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill() }
export const round = (ctx, color, x, y, w, h, r) => { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill() }

// Fills the current path's box with the photo, cropped to cover it.
export function photoBox(ctx, img, x, y, w, h, radius = 0) {
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, radius)
  ctx.clip()
  const s = Math.max(w / img.width, h / img.height)
  ctx.drawImage(img, x + (w - img.width * s) / 2, y + (h - img.height * s) / 2, img.width * s, img.height * s)
  ctx.restore()
}

export function photoCircle(ctx, img, x, y, r, ring) {
  if (!img) return
  photoBox(ctx, img, x - r, y - r, r * 2, r * 2, r)
  ctx.lineWidth = r * 0.07
  ctx.strokeStyle = ring
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.stroke()
}

// Mixes two #rrggbb colours; t = 0 gives a, t = 1 gives b.
export function mix(a, b, t) {
  const p = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16)
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join('')
}
