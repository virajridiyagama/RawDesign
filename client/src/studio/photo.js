import { tr } from '../i18n.js'
import { cartoon } from './cartoon.js'

// Photo tools that work on pixels. Nothing here changes the stored picture: the
// settings live on the element and are applied while drawing.
export const ADJUST = [
  ['bright', tr('එළිය'), 20, 200, 100], ['contrast', 'Contrast', 20, 200, 100], ['sat', tr('පාට ගතිය'), 0, 250, 100],
  ['warm', tr('උණුසුම / සීතල'), -100, 100, 0], ['fade', tr('මැකුණු ගතිය'), 0, 100, 0], ['sharp', tr('පැහැදිලි කරන්න'), 0, 100, 0],
  ['blur', tr('බොඳ කරන්න'), 0, 100, 0], ['vig', tr('දාර අඳුරු කරන්න'), 0, 100, 0],
]
export const PLAIN = Object.fromEntries(ADJUST.map(([k, , , , d]) => [k, d]))

// Ready-made looks: small recipes on top of the sliders.
export const LOOKS = {
  none: [tr('මුල් එක'), {}],
  cartoon: ['Cartoon', { toon: 'cartoon' }],
  comic: ['Comic', { toon: 'comic' }],
  paint: [tr('පින්තාරු'), { toon: 'paint' }],
  sketch: [tr('පැන්සල'), { toon: 'sketch' }],
  bright: [tr('දීප්තිමත්'), { bright: 1.1, contrast: 1.08, sat: 1.25 }],
  sunny: [tr('හිරු එළිය'), { warm: 0.5, bright: 1.06, sat: 1.12 }],
  cool: [tr('සීතල'), { warm: -0.5, contrast: 1.05 }],
  film: ['Film', { fade: 0.4, sat: 0.82, warm: 0.18, vig: 0.2 }],
  retro: ['Retro', { sat: 0.7, fade: 0.25, tint: ['#5a2a4a', '#ffe2a8', 0.35], vig: 0.3 }],
  bold: [tr('තද පාට'), { contrast: 1.32, sat: 1.4 }],
  cinema: ['Cinema', { tint: ['#0a4a55', '#ffc58a', 0.38], contrast: 1.12 }],
  bw: [tr('කළු සුදු'), { sat: 0, contrast: 1.08 }],
  noir: ['Noir', { sat: 0, contrast: 1.55, vig: 0.45 }],
  sepia: ['Sepia', { sat: 0, tint: ['#3b2412', '#fff0d6', 0.85] }],
  duoBlue: ['Duo 1', { duo: ['#1433c4', '#ffe9df'] }],
  duoPink: ['Duo 2', { duo: ['#3a1078', '#ffb3c7'] }],
  duoLime: ['Duo 3', { duo: ['#0e3b34', '#dcff6e'] }],
}

export const TOONS = Object.entries(LOOKS).filter(([, [, o]]) => o.toon).map(([k, [name]]) => [k, name])

const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
export const isPlain = (e) => (!e.look || e.look === 'none') && ADJUST.every(([k, , , , d]) => (e[k] ?? d) === d)

// Three box blurs are close to a real Gaussian and take the same time at any radius.
function boxBlur(d, w, h, r) {
  if (r < 1) return d
  let a = d; let b = new Uint8ClampedArray(d.length)
  const pass = (src, out, n, m, stepIn, stepLine) => {
    const size = r * 2 + 1
    for (let l = 0; l < m; l++) {
      const o = l * stepLine
      for (let c = 0; c < 4; c++) {
        let sum = 0
        for (let i = -r; i <= r; i++) sum += src[o + Math.min(n - 1, Math.max(0, i)) * stepIn + c]
        for (let i = 0; i < n; i++) {
          out[o + i * stepIn + c] = sum / size
          sum += src[o + Math.min(n - 1, i + r + 1) * stepIn + c] - src[o + Math.max(0, i - r) * stepIn + c]
        }
      }
    }
  }
  for (let i = 0; i < 3; i++) { pass(a, b, w, h, 4, w * 4); if (a === d) a = new Uint8ClampedArray(d.length); pass(b, a, h, w, w * 4, 4) }
  return a
}
// Transparent pixels must not bleed their hidden colour into the blur.
const premultiply = (d) => { const o = new Uint8ClampedArray(d.length); for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; o[i] = d[i] * a; o[i + 1] = d[i + 1] * a; o[i + 2] = d[i + 2] * a; o[i + 3] = d[i + 3] } return o }
const undo = (d) => { for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; if (a && a < 1) { d[i] /= a; d[i + 1] /= a; d[i + 2] /= a } } return d }

export function applyPixels(px, e) {
  const { width: w, height: h } = px
  const look = LOOKS[e.look]?.[1] || {}
  const amount = (e.lookAmt ?? 100) / 100
  const part = (v, plain) => plain + ((v ?? plain) - plain) * amount
  const v = { ...PLAIN, ...Object.fromEntries(Object.keys(PLAIN).map((k) => [k, e[k] ?? PLAIN[k]])) }
  const big = Math.max(w, h)
  if (look.toon) cartoon(px, look.toon, amount)
  let d = px.data
  if (v.blur || v.sharp) {
    const clear = new Uint8ClampedArray(premultiply(d))
    if (v.blur) d = undo(boxBlur(clear, w, h, Math.max(1, Math.round((v.blur / 100) ** 1.6 * big * 0.035))))
    if (v.sharp) {
      const base = v.blur ? premultiply(d) : clear
      const soft = undo(boxBlur(base, w, h, Math.max(1, Math.round(big * 0.0022))))
      const k = v.sharp / 45; const o = new Uint8ClampedArray(d.length)
      for (let i = 0; i < d.length; i += 4) { for (let c = 0; c < 3; c++) o[i + c] = d[i + c] + (d[i + c] - soft[i + c]) * k; o[i + 3] = d[i + 3] }
      d = o
    }
  }
  const bright = (v.bright / 100) * part(look.bright, 1)
  const contrast = [v.contrast / 100, part(look.contrast, 1)]
  const sat = (v.sat / 100) * part(look.sat, 1)
  const warm = v.warm / 100 + part(look.warm, 0)
  const fade = Math.min(1, v.fade / 100 + part(look.fade, 0))
  const vig = Math.min(1, v.vig / 100 + part(look.vig, 0))
  const tint = look.tint && [rgb(look.tint[0]), rgb(look.tint[1]), look.tint[2] * amount]
  const duo = look.duo && look.duo.map(rgb)
  const out = px.data
  for (let y = 0, i = 0; y < h; y++) {
    const dy = (y / h - 0.5) * 2
    for (let x = 0; x < w; x++, i += 4) {
      if (!d[i + 3]) { out[i + 3] = 0; continue }
      let r = clamp((d[i] / 255) * bright); let g = clamp((d[i + 1] / 255) * bright); let b = clamp((d[i + 2] / 255) * bright)
      for (const c of contrast) if (c !== 1) { r = clamp((r - 0.5) * c + 0.5); g = clamp((g - 0.5) * c + 0.5); b = clamp((b - 0.5) * c + 0.5) }
      let l = 0.2126 * r + 0.7152 * g + 0.0722 * b
      if (sat !== 1) { r = clamp(l + (r - l) * sat); g = clamp(l + (g - l) * sat); b = clamp(l + (b - l) * sat) }
      if (warm) { r = clamp(r + warm * 0.14 * (1 - Math.abs(r - 0.5))); g = clamp(g + warm * 0.03); b = clamp(b - warm * 0.16 * (1 - Math.abs(b - 0.5))) }
      if (tint || duo) l = 0.2126 * r + 0.7152 * g + 0.0722 * b
      if (tint) { const [lo, hi, t] = tint; r += (lo[0] + (hi[0] - lo[0]) * l - r) * t; g += (lo[1] + (hi[1] - lo[1]) * l - g) * t; b += (lo[2] + (hi[2] - lo[2]) * l - b) * t }
      if (duo) { const [lo, hi] = duo; r += (lo[0] + (hi[0] - lo[0]) * l - r) * amount; g += (lo[1] + (hi[1] - lo[1]) * l - g) * amount; b += (lo[2] + (hi[2] - lo[2]) * l - b) * amount }
      if (fade) { r = r * (1 - fade * 0.38) + fade * 0.2; g = g * (1 - fade * 0.38) + fade * 0.2; b = b * (1 - fade * 0.36) + fade * 0.22 }
      if (vig) { const dx = (x / w - 0.5) * 2; const q = dx * dx + dy * dy; const m = 1 - vig * 0.75 * clamp((q - 0.35) / 1.5); r *= m; g *= m; b *= m }
      out[i] = r * 255; out[i + 1] = g * 255; out[i + 2] = b * 255; out[i + 3] = d[i + 3]
    }
  }
  return px
}

export const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }

// The picture with crop and looks applied, no larger than it will be shown. The last few are kept.
const kept = new WeakMap()
export function processed(img, e, need) {
  const crop = e.crop || { x: 0, y: 0, w: 1, h: 1 }
  const sw = img.width * crop.w; const sh = img.height * crop.h
  const steps = [160, 320, 640, 960, 1400, 2000, 2800]
  const longest = Math.min(Math.max(sw, sh), steps.find((s) => s >= need) || 2800, LOOKS[e.look]?.[1].toon ? 1400 : 2800) // drawings need no more
  const s = longest / Math.max(sw, sh)
  const key = [crop.x, crop.y, crop.w, crop.h, Math.round(longest), e.look, e.lookAmt, ...ADJUST.map(([k]) => e[k])].join()
  let mine = kept.get(img)
  if (!mine) kept.set(img, (mine = new Map()))
  if (mine.has(key)) return mine.get(key)
  const c = canvasOf(sw * s, sh * s)
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, img.width * crop.x, img.height * crop.y, sw, sh, 0, 0, c.width, c.height)
  if (!isPlain(e)) ctx.putImageData(applyPixels(ctx.getImageData(0, 0, c.width, c.height), e), 0, 0)
  if (mine.size > 5) mine.delete(mine.keys().next().value)
  mine.set(key, c)
  return c
}

// Reads the picture's own light and colour and suggests slider positions.
export function autoFix(img, area) {
  const crop = area || { x: 0, y: 0, w: 1, h: 1 }
  const c = canvasOf(120, 120); const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, img.width * crop.x, img.height * crop.y, img.width * crop.w, img.height * crop.h, 0, 0, 120, 120)
  const d = ctx.getImageData(0, 0, 120, 120).data
  const light = []; let colour = 0; let r = 0; let b = 0
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 40) continue
    light.push(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]); r += d[i]; b += d[i + 2]
    colour += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])
  }
  if (!light.length) return {}
  light.sort((x, y) => x - y)
  const n = light.length; const lo = light[Math.floor(n * 0.03)]; const hi = light[Math.floor(n * 0.97)]; const mid = light[n >> 1]
  const keep = (v, a, z) => Math.round(Math.min(z, Math.max(a, v)))
  return {
    bright: keep(100 * Math.sqrt(128 / Math.max(30, mid)), 88, 145), contrast: keep(100 * Math.sqrt(225 / Math.max(60, hi - lo)), 100, 135),
    sat: keep(100 + (55 - colour / n) * 0.7, 100, 135), warm: keep(((b - r) / n) * 0.5, -25, 25), sharp: 18,
  }
}

// ---- eraser, magic wand and spot removal: these make a new picture ----
export function wand(px, x, y, tolerance) {
  const { width: w, height: h, data: d } = px
  const s = (Math.floor(y) * w + Math.floor(x)) * 4
  const from = [d[s], d[s + 1], d[s + 2]]
  if (!d[s + 3]) return 0
  const seen = new Uint8Array(w * h); const stack = [s / 4]; let n = 0
  while (stack.length) {
    const i = stack.pop()
    if (seen[i]) continue
    seen[i] = 1
    const p = i * 4
    if (!d[p + 3]) continue
    const f = Math.hypot(d[p] - from[0], d[p + 1] - from[1], d[p + 2] - from[2])
    if (f > tolerance * 1.35) continue
    if (f > tolerance) { d[p + 3] = Math.min(d[p + 3], ((f - tolerance) / (tolerance * 0.35)) * 255); continue }
    d[p + 3] = 0; n++
    const cx = i % w
    if (cx) stack.push(i - 1)
    if (cx < w - 1) stack.push(i + 1)
    if (i >= w) stack.push(i - w)
    if (i < w * (h - 1)) stack.push(i + w)
  }
  return n
}

// Fills the marked area from its surroundings, working inwards, then evens it out.
export function heal(px, mask) {
  const { width: w, height: h, data: d } = px
  let x0 = w; let y0 = h; let x1 = -1; let y1 = -1
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  if (x1 < 0) return false
  const todo = new Uint8Array(mask); let ring = []
  const list = []
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (mask[y * w + x]) list.push(y * w + x)
  const near = (i, use, out) => { let n = 0; const x = i % w; const y = (i / w) | 0; out[0] = out[1] = out[2] = out[3] = 0
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx; const b = y + dy; if ((!dx && !dy) || a < 0 || b < 0 || a >= w || b >= h) continue; const j = b * w + a; if (use && todo[j]) continue; for (let c = 0; c < 4; c++) out[c] += d[j * 4 + c]; n++ }
    return n }
  const sum = [0, 0, 0, 0]
  let left = list
  while (left.length) {
    ring = []; const rest = []
    for (const i of left) { const n = near(i, true, sum); if (n) ring.push([i, sum.map((v) => v / n)]); else rest.push(i) }
    if (!ring.length) return false // everything was marked
    for (const [i, v] of ring) { for (let c = 0; c < 4; c++) d[i * 4 + c] = v[c]; todo[i] = 0 }
    left = rest
  }
  const rounds = Math.min(160, Math.max(24, (x1 - x0 + y1 - y0) >> 1))
  if (list.length < 90000) for (let r = 0; r < rounds; r++) for (const i of r % 2 ? list : [...list].reverse()) { const n = near(i, false, sum); for (let c = 0; c < 4; c++) d[i * 4 + c] = sum[c] / n }
  // A little grain, so the repaired place does not look painted.
  for (const i of list) { const g = (Math.random() - 0.5) * 5; for (let c = 0; c < 3; c++) d[i * 4 + c] += g }
  return true
}
