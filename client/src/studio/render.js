import { tr } from '../i18n.js'
import { FONTS, collectText } from '../canvas.js'
import { draw } from '../templates.js'
import { ICONS, LINES, shapePath } from './shapes.jsx'
import { canvasOf, isPlain, processed } from './photo.js'
import { fillText, wordsFor } from '../../../shared/diary.js'

const fontOf = (e) => `${e.italic ? 'italic ' : ''}${e.bold ? 700 : 400} ${e.size}px ${FONTS[e.family] || FONTS.noto}`
const scratch = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d')
const graphemes = (s) => [...new Intl.Segmenter('si', { granularity: 'grapheme' }).segment(s)].map((x) => x.segment)

const cache = new Map()
export function wrap(e) {
  const font = fontOf(e)
  const key = `${font}|${e.w}|${e.text}`
  if (cache.has(key)) return cache.get(key)
  scratch.font = font
  const fits = (s) => scratch.measureText(s).width <= e.w + 1
  const lines = []
  for (const para of e.text.split('\n')) {
    let line = ''
    for (let word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (fits(next)) { line = next; continue }
      if (line) lines.push(line)
      while (word && !fits(word)) { // one word wider than the box
        const g = graphemes(word)
        let n = g.length - 1
        while (n > 1 && !fits(g.slice(0, n).join(''))) n--
        n = Math.max(n, 1)
        if (n >= g.length) break
        lines.push(g.slice(0, n).join(''))
        word = g.slice(n).join('')
      }
      line = word
    }
    lines.push(line)
  }
  if (cache.size > 600) cache.clear()
  cache.set(key, lines)
  return lines
}
export const clearTextCache = () => cache.clear()
// Text boxes are always exactly as tall as their lines.
export const fitText = (e) => (e.type === 'text' ? { ...e, h: Math.max(1, wrap(e).length) * e.size * e.lh } : e)

function drawText(ctx, e) {
  const step = e.size * e.lh
  const x = e.align === 'left' ? 0 : e.align === 'right' ? e.w : e.w / 2
  const m = ctx.getTransform()
  const scale = Math.hypot(m.a, m.b)
  ctx.font = fontOf(e)
  ctx.textAlign = e.align
  ctx.textBaseline = 'top'
  ctx.lineJoin = 'round'
  wrap(e).forEach((l, i) => {
    const y = i * step + (step - e.size) / 2
    const w = ctx.measureText(l).width
    const left = e.align === 'left' ? 0 : e.align === 'right' ? e.w - w : (e.w - w) / 2
    if (e.effect === 'highlight' && l) { ctx.fillStyle = e.color2; ctx.beginPath(); ctx.roundRect(left - e.size * 0.2, i * step, w + e.size * 0.4, step, e.size * 0.12); ctx.fill() }
    ctx.save()
    if (e.effect === 'shadow') { ctx.shadowColor = e.color2; ctx.shadowOffsetX = ctx.shadowOffsetY = e.size * 0.05 * scale; ctx.shadowBlur = e.size * 0.08 * scale }
    if (e.effect === 'outline') { ctx.strokeStyle = e.color2; ctx.lineWidth = e.size * 0.14; ctx.strokeText(l, x, y) }
    ctx.fillStyle = e.color
    ctx.fillText(l, x, y)
    ctx.restore()
    if (e.underline && l) { ctx.fillStyle = e.color; ctx.fillRect(left, y + e.size * 1.08, w, e.size * 0.06) }
  })
}

function cover(ctx, img, w, h, { zoom = 1, fx = 50, fy = 50 } = {}) {
  const s = Math.max(w / img.width, h / img.height) * zoom
  ctx.drawImage(img, (w - img.width * s) * (fx / 100), (h - img.height * s) * (fy / 100), img.width * s, img.height * s)
}

// Shadow or glow for whatever is drawn next. Canvas shadows ignore the page's scale, so it is added here.
function lift(ctx, e) {
  if (!e.sh || e.sh === 'none') return
  const m = ctx.getTransform(); const k = Math.hypot(m.a, m.b); const size = Math.min(e.w, e.h)
  ctx.shadowColor = e.shColor || '#00000073'
  ctx.shadowBlur = size * ((e.shSize ?? 40) / 100) * (e.sh === 'glow' ? 0.34 : e.sh === 'hard' ? 0 : 0.2) * k
  const far = e.sh === 'glow' ? 0 : size * ((e.shDist ?? 30) / 100) * 0.16 * k
  ctx.shadowOffsetX = e.sh === 'hard' ? far : far * 0.35; ctx.shadowOffsetY = far
}
const paint = (ctx, e) => {
  if (!e.fill2 || e.fill === 'none') return e.fill
  const g = e.gdir === 'radial' ? ctx.createRadialGradient(e.w / 2, e.h / 2, 0, e.w / 2, e.h / 2, Math.max(e.w, e.h) / 2) : ctx.createLinearGradient(0, 0, e.gdir === 'down' ? 0 : e.w, e.gdir === 'right' ? 0 : e.h)
  g.addColorStop(0, e.fill); g.addColorStop(1, e.fill2)
  return g
}

function drawPhoto(ctx, e, img) {
  const path = shapePath(e.mask, e.w, e.h)
  const soft = e.soft && e.soft !== 'none'; const outline = e.outline ? (e.outline / 100) * Math.min(e.w, e.h) * 0.12 : 0
  const m = ctx.getTransform(); const k = Math.min(Math.hypot(m.a, m.b), 3000 / Math.max(e.w, e.h))
  const source = () => { const zoom = e.zoom || 1; return isPlain(e) && !e.crop ? img : processed(img, e, Math.max(e.w, e.h) * k * zoom * 1.05) }
  const picture = (c) => {
    c.save(); c.clip(path)
    if (img) cover(c, source(), e.w, e.h, e); else { c.fillStyle = '#dfe3f0'; c.fillRect(0, 0, e.w, e.h) }
    c.restore()
    if (e.sw) { c.strokeStyle = e.stroke; c.lineWidth = e.sw; c.stroke(path) }
  }
  if (!soft && !outline && (!e.sh || e.sh === 'none')) return picture(ctx)
  // Effects follow the picture's real edge, so it is put together on its own sheet first.
  const pad = (e.sw || 0) / 2 + outline + 2 / k
  const sheet = () => { const c = canvasOf((e.w + pad * 2) * k, (e.h + pad * 2) * k); const x = c.getContext('2d'); x.scale(k, k); x.translate(pad, pad); return [c, x] }
  let [c, x] = sheet()
  picture(x)
  if (soft) {
    const n = Math.max(0.02, (e.softAmt ?? 50) / 100)
    x.globalCompositeOperation = 'destination-in'
    const wipe = (x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#0000'); g.addColorStop(n, '#000'); x.fillStyle = g; x.fillRect(-pad, -pad, e.w + pad * 2, e.h + pad * 2) }
    if (e.soft === 'round') { const g = x.createRadialGradient(0, 0, 1 - n * 0.9, 0, 0, 1); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); x.save(); x.translate(e.w / 2, e.h / 2); x.scale(e.w / 2, e.h / 2); x.fillStyle = g; x.fillRect(-2, -2, 4, 4); x.restore() }
    if (e.soft === 'left') wipe(0, 0, e.w, 0)
    if (e.soft === 'right') wipe(e.w, 0, 0, 0)
    if (e.soft === 'top') wipe(0, 0, 0, e.h)
    if (e.soft === 'bottom') wipe(0, e.h, 0, 0)
    x.globalCompositeOperation = 'source-over'
  }
  if (outline) {
    const [flat, f] = sheet()
    f.setTransform(1, 0, 0, 1, 0, 0); f.drawImage(c, 0, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = e.outColor || '#ffffff'; f.fillRect(0, 0, flat.width, flat.height)
    const [whole, y] = sheet()
    y.setTransform(1, 0, 0, 1, 0, 0)
    for (const r of outline * k > 6 ? [1, 0.55] : [1]) for (let a = 0; a < 40; a++) y.drawImage(flat, Math.cos((a * Math.PI) / 20) * outline * k * r, Math.sin((a * Math.PI) / 20) * outline * k * r)
    y.drawImage(c, 0, 0)
    c = whole
  }
  lift(ctx, e)
  const put = () => ctx.drawImage(c, -pad, -pad, e.w + pad * 2, e.h + pad * 2)
  put()
  if (e.sh === 'glow') put()
}

function drawElement(ctx, e, images) {
  ctx.save()
  if (e.blend) ctx.globalCompositeOperation = e.blend
  ctx.globalAlpha = (e.opacity ?? 100) / 100
  ctx.translate(e.x + e.w / 2, e.y + e.h / 2)
  ctx.rotate((e.rot * Math.PI) / 180)
  if (e.flip) ctx.scale(-1, 1)
  ctx.translate(-e.w / 2, -e.h / 2)
  if (e.type === 'text') drawText(ctx, e)
  else if (e.type === 'icon') {
    ctx.scale(e.w / 24, e.h / 24)
    ctx.strokeStyle = e.fill; ctx.lineWidth = 1.6; ctx.lineCap = ctx.lineJoin = 'round'
    ctx.stroke(new Path2D(ICONS[e.icon]))
  } else if (e.type === 'image') {
    drawPhoto(ctx, e, images.get(e.asset))
  } else if (e.type === 'draw') { // freehand line; points are kept inside a 0-1 box
    ctx.strokeStyle = e.fill; ctx.lineWidth = e.pen * (e.w / e.w0); ctx.lineCap = ctx.lineJoin = 'round'
    ctx.beginPath()
    const p = e.pts.map(([x, y]) => [x * e.w, y * e.h])
    ctx.moveTo(...p[0])
    if (p.length < 3) ctx.lineTo(...(p[1] || [p[0][0] + 0.01, p[0][1]]))
    else { for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); ctx.lineTo(...p.at(-1)) }
    ctx.stroke()
  } else if (LINES.includes(e.shape)) {
    ctx.strokeStyle = e.fill; ctx.lineWidth = e.h
    if (e.shape === 'dash') ctx.setLineDash([e.h * 4, e.h * 3])
    if (e.shape === 'dots') { ctx.setLineDash([0, e.h * 2.2]); ctx.lineCap = 'round' }
    ctx.beginPath(); ctx.moveTo(0, e.h / 2); ctx.lineTo(e.w, e.h / 2); ctx.stroke()
  } else {
    const path = shapePath(e.shape, e.w, e.h)
    if (e.fill !== 'none') { ctx.save(); lift(ctx, e); ctx.fillStyle = paint(ctx, e); ctx.fill(path); ctx.restore() }
    if (e.sw) { ctx.strokeStyle = e.stroke; ctx.lineWidth = e.sw; ctx.lineJoin = 'round'; ctx.stroke(path) }
  }
  ctx.restore()
}

function drawBackground(ctx, bg, w, h, images) {
  ctx.save()
  ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip()
  ctx.fillStyle = bg.color2 && bg.type === 'grad' ? (() => {
    const g = ctx.createLinearGradient(0, 0, bg.dir === 'down' ? 0 : w, h)
    g.addColorStop(0, bg.color); g.addColorStop(1, bg.color2)
    return g
  })() : bg.type === 'color' ? bg.color : '#ffffff'
  ctx.fillRect(0, 0, w, h)
  if (bg.type === 'image' && images.get(bg.asset)) cover(ctx, images.get(bg.asset), w, h)
  if (bg.type === 'art') { // template artwork, scaled to cover the page if the page was resized
    const [aw, ah] = bg.size
    const s = Math.max(w / aw, h / ah)
    ctx.translate((w - aw * s) / 2, (h - ah * s) / 2)
    ctx.scale(s, s)
    collectText(() => draw(ctx, bg.kind, bg, null, bg.size))
  }
  ctx.restore()
}

// The dates of a repeating page, at its at-th time. A longer date shrinks instead of taking another line.
function dated(page, at) {
  if (!page.repeat) return page.els
  const words = wordsFor(page.repeat, at)
  return page.els.map((e) => {
    if (e.type !== 'text' || !e.text.includes('{')) return e
    const text = fillText(e.text, words)
    if (text === e.text) return e
    const lines = text.split('\n').length; let out = { ...e, text }
    while (out.size > e.size * 0.5 && wrap(out).length > lines) out = { ...out, size: out.size * 0.95, lh: out.lh / 0.95 }
    return fitText(out)
  })
}

export function drawPage(ctx, design, page, images, { transparent = false, hide, at = 0 } = {}) {
  if (!transparent) drawBackground(ctx, page.bg, design.w, design.h, images)
  for (const e of dated(page, at)) if (e.id !== hide) drawElement(ctx, e, images)
}

const loaded = new Map() // data URL -> image promise, shared by every view
export function loadImage(url) {
  if (!loaded.has(url)) {
    if (loaded.size > 80) loaded.clear()
    loaded.set(url, new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => { loaded.delete(url); reject(new Error(tr('Photo එක කියවන්න බැහැ.'))) }
      i.src = url
    }))
  }
  return loaded.get(url)
}
export async function loadAssets(assets) {
  const out = new Map()
  await Promise.all(Object.entries(assets).map(async ([id, url]) => { try { out.set(id, await loadImage(url)) } catch { /* drawn as a grey box */ } }))
  return out
}

export async function pageToCanvas(design, page, scale = 1, options) {
  const c = document.createElement('canvas')
  c.width = Math.round(design.w * scale)
  c.height = Math.round(design.h * scale)
  const ctx = c.getContext('2d')
  ctx.scale(scale, scale)
  drawPage(ctx, design, page, await loadAssets(design.assets), options)
  return c
}

// Shrinks an uploaded picture; WebP keeps transparency.
export async function shrinkFile(file, max = 1400, use) {
  if (!file.type.startsWith('image/')) throw new Error(tr('Photo file එකක් තෝරන්න.'))
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const s = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s))
    const ctx = c.getContext('2d')
    if (use === 'paper') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height) } // Word cannot open WebP
    ctx.drawImage(img, 0, 0, c.width, c.height)
    if (use === 'paper') return { url: c.toDataURL('image/jpeg', 0.88), w: c.width, h: c.height }
    return { url: c.toDataURL('image/webp', 0.86), w: c.width, h: c.height }
  } finally { loaded.delete(url); URL.revokeObjectURL(url) }
}

// Clears the area connected to the picture's edge whose colour is close to the edge colour.
export async function removeBackground(url, tolerance = 48) {
  const img = await loadImage(url)
  const c = document.createElement('canvas')
  const w = (c.width = img.width)
  const h = (c.height = img.height)
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const px = ctx.getImageData(0, 0, w, h)
  const d = px.data
  const edge = []
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x)
  for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1)
  const median = [0, 1, 2].map((k) => edge.map((i) => d[i * 4 + k]).sort((a, b) => a - b)[edge.length >> 1])
  const far = (i) => Math.hypot(d[i * 4] - median[0], d[i * 4 + 1] - median[1], d[i * 4 + 2] - median[2])
  const seen = new Uint8Array(w * h)
  const stack = edge.filter((i) => far(i) < tolerance)
  let cleared = 0
  while (stack.length) {
    const i = stack.pop()
    if (seen[i]) continue
    seen[i] = 1
    const f = far(i)
    if (f >= tolerance * 1.5) continue
    d[i * 4 + 3] = f < tolerance ? 0 : Math.min(d[i * 4 + 3], ((f - tolerance) / (tolerance * 0.5)) * 255)
    if (f >= tolerance) continue
    cleared++
    const x = i % w
    if (x > 0) stack.push(i - 1)
    if (x < w - 1) stack.push(i + 1)
    if (i >= w) stack.push(i - w)
    if (i < w * (h - 1)) stack.push(i + w)
  }
  if (cleared < w * h * 0.03) throw new Error(tr('අයින් කරන්න පුළුවන් එක පාට background එකක් හමු වුණේ නැහැ.'))
  ctx.putImageData(px, 0, 0)
  return c.toDataURL('image/webp', 0.9)
}
