import { tr } from './i18n.js'
import { block, disc, mix, rect, round } from './canvas.js'

// Second set of cover and post artwork. Same arguments as layouts.js.
const WHITE = '#ffffff'
const DARK = '#000000'
const scaleOf = (ctx) => { const m = ctx.getTransform(); return Math.hypot(m.a, m.b) }
const shadow = (ctx, blur, dy, color) => { const s = scaleOf(ctx); ctx.shadowColor = color; ctx.shadowBlur = blur * s; ctx.shadowOffsetY = dy * s }
const glow = (ctx, x, y, r, color) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + '00'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2) }
const down = (ctx, h, a, b) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); return g }

function aurora({ ctx, W, H, u, main, accent, f }) {
  rect(ctx, mix(main, DARK, 0.35), 0, 0, W, H)
  glow(ctx, W * 0.1, H * 0.1, W * 0.9, mix(main, WHITE, 0.22))
  glow(ctx, W * 0.95, H * 0.3, W * 0.62, accent)
  glow(ctx, W * 0.15, H * 0.86, W * 0.7, mix(main, accent, 0.55))
  glow(ctx, W * 0.9, H * 1.02, W * 0.6, mix(main, WHITE, 0.3))
  const x = 9 * u; const y = H * 0.17; const h = H * 0.6
  ctx.save(); shadow(ctx, 5 * u, 2 * u, 'rgba(0,0,0,.3)'); round(ctx, mix(main, DARK, 0.3) + 'c4', x, y, 82 * u, h, 5 * u); ctx.restore()
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 0.25 * u; ctx.beginPath(); ctx.roundRect(x, y, 82 * u, h, 5 * u); ctx.stroke()
  block(ctx, [[f.grade, 4.6 * u, { color: accent, maxLines: 1 }]], 15 * u, y + 5 * u, y + 13 * u, 70 * u, { align: 'left' })
  block(ctx, [[f.title, 16 * u, { color: WHITE, family: 'yaldevi', maxLines: 3 }], [f.subtitle, 4.8 * u, { color: 'rgba(255,255,255,.86)', bold: false, maxLines: 2 }]], 15 * u, y + 14 * u, y + h - 6 * u, 70 * u, { align: 'left', anchor: 'bottom', gap: 2 * u })
  block(ctx, [[f.name, 4.6 * u, { color: WHITE, maxLines: 1 }], [f.footer, 3.5 * u, { color: 'rgba(255,255,255,.85)', bold: false, maxLines: 1 }]], 15 * u, H * 0.8, H * 0.95, 74 * u, { align: 'left' })
}

function deco({ ctx, W, H, u, main, accent, f }) {
  ctx.fillStyle = down(ctx, H, main, mix(main, DARK, 0.5)); ctx.fillRect(0, 0, W, H)
  ctx.save(); ctx.beginPath(); ctx.rect(5 * u, 5 * u, W - 10 * u, H - 10 * u); ctx.clip()
  ctx.strokeStyle = accent; ctx.lineWidth = 0.28 * u
  const k = H < W * 1.2 ? 0.6 : 1
  for (const [y, dir] of [[5 * u, 1], [H - 5 * u, -1]]) {
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * 8 * u * k, y + dir * Math.sin(a) * 8 * u * k); ctx.lineTo(W / 2 + Math.cos(a) * 21 * u * k, y + dir * Math.sin(a) * 21 * u * k); ctx.stroke() }
    for (const r of [8, 21, 23]) { ctx.beginPath(); ctx.arc(W / 2, y, r * u * k, 0, Math.PI * 2); ctx.stroke() }
  }
  ctx.restore()
  ctx.strokeStyle = accent
  for (const [m, lw, c] of [[5, 0.7, 6], [7, 0.25, 6]]) {
    const a = m * u; const s = c * u; const r = W - a; const b = H - a
    ctx.lineWidth = lw * u; ctx.beginPath()
    ctx.moveTo(a + s, a); ctx.lineTo(r - s, a); ctx.lineTo(r - s, a + s); ctx.lineTo(r, a + s); ctx.lineTo(r, b - s); ctx.lineTo(r - s, b - s); ctx.lineTo(r - s, b); ctx.lineTo(a + s, b); ctx.lineTo(a + s, b - s); ctx.lineTo(a, b - s); ctx.lineTo(a, a + s); ctx.lineTo(a + s, a + s); ctx.closePath(); ctx.stroke()
  }
  block(ctx, [[f.title, 15 * u, { color: accent, family: 'abhaya', maxLines: 2 }], [f.subtitle, 4.4 * u, { color: WHITE, bold: false, maxLines: 2 }]], W / 2, (8 + 23 * k) * u, H * 0.56, 74 * u, { gap: 2 * u })
  rect(ctx, accent, W / 2 - 17 * u, H * 0.585, 34 * u, 0.25 * u)
  ctx.save(); ctx.translate(W / 2, H * 0.585); ctx.rotate(Math.PI / 4); rect(ctx, accent, -1.1 * u, -1.1 * u, 2.2 * u, 2.2 * u); ctx.restore()
  block(ctx, [[f.grade, 6 * u, { color: WHITE, family: 'abhaya', maxLines: 1 }], [f.name, 4.2 * u, { color: accent, maxLines: 1 }], [f.footer, 3.3 * u, { color: WHITE, bold: false, maxLines: 1 }]], W / 2, H * 0.61, H - (7 + 23 * k) * u, 74 * u)
}

function papercut({ ctx, W, H, u, main, accent, paper, f }) {
  rect(ctx, mix(main, DARK, 0.25), 0, 0, W, H)
  const cx = W / 2; const cy = H * 0.455
  const layers = [[0.66, mix(main, DARK, 0.05)], [0.59, main], [0.525, mix(main, accent, 0.35)], [0.465, mix(main, accent, 0.7)], [0.41, accent], [0.355, paper]]
  for (const [i, [k, color]] of layers.entries()) {
    ctx.save(); shadow(ctx, 2.6 * u, 1.1 * u, 'rgba(0,0,0,.34)'); ctx.fillStyle = color; ctx.beginPath()
    for (let a = 0; a <= 120; a++) {
      const t = (a / 120) * Math.PI * 2
      const wob = 1 + 0.055 * Math.sin(t * 3 + i * 0.8) + 0.035 * Math.sin(t * 5 - i * 1.3)
      ctx.lineTo(cx + Math.cos(t) * W * k * 1.06 * wob, cy + Math.sin(t) * Math.min(H, W * 1.25) * k * wob)
    }
    ctx.closePath(); ctx.fill(); ctx.restore()
  }
  const shade = ctx.createLinearGradient(0, H * 0.84, 0, H); shade.addColorStop(0, mix(main, DARK, 0.4) + '00'); shade.addColorStop(0.55, mix(main, DARK, 0.4) + 'e0'); shade.addColorStop(1, mix(main, DARK, 0.4))
  ctx.fillStyle = shade; ctx.fillRect(0, H * 0.84, W, H * 0.16)
  const ry = Math.min(H, W * 1.25) * 0.27
  block(ctx, [[f.grade, 4.8 * u, { color: mix(main, DARK, 0.1), maxLines: 1 }], [f.title, 13 * u, { color: main, family: 'gemunu', maxLines: 2 }], [f.subtitle, 4.2 * u, { color: '#30343f', bold: false, maxLines: 2 }]], cx, cy - ry, cy + ry, 58 * u)
  block(ctx, [[f.name, 4.4 * u, { color: WHITE, maxLines: 1 }], [f.footer, 3.4 * u, { color: WHITE, bold: false, maxLines: 1 }]], cx, H * 0.885, H * 0.985, 84 * u, { gap: 0 })
}

function leaf(ctx, len, w, color, vein) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-w, -len * 0.3, -w * 0.75, -len * 0.8, 0, -len); ctx.bezierCurveTo(w * 0.75, -len * 0.8, w, -len * 0.3, 0, 0); ctx.fill()
  ctx.strokeStyle = vein; ctx.lineWidth = len * 0.012; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len * 0.93)
  for (let i = 1; i < 6; i++) { const y = -len * (0.1 + i * 0.13); const s = w * (0.52 - Math.abs(i - 2.5) * 0.09); ctx.moveTo(0, y); ctx.lineTo(-s, y - len * 0.1); ctx.moveTo(0, y); ctx.lineTo(s, y - len * 0.1) }
  ctx.stroke()
}
function botanic({ ctx, W, H, u, main, accent, paper, f }) {
  rect(ctx, paper, 0, 0, W, H)
  const tones = [mix(main, WHITE, 0.25), main, mix(main, accent, 0.45), accent, mix(main, DARK, 0.25), mix(accent, WHITE, 0.35)]
  const spray = (x, y, turn, k) => [[-62, 34, 3], [66, 33, 5], [-38, 42, 0], [44, 40, 2], [-16, 45, 1], [20, 39, 4], [2, 29, 3]].forEach(([a, len, c]) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(turn + (a * Math.PI) / 180); leaf(ctx, len * u * k, len * u * k * 0.27, tones[c], 'rgba(255,255,255,.32)'); ctx.restore()
  })
  const k = H / W < 1.2 ? 0.9 : 1.25
  spray(-2 * u, -2 * u, (135 * Math.PI) / 180, k); spray(W + 2 * u, H + 2 * u, (-45 * Math.PI) / 180, k)
  ctx.strokeStyle = main; ctx.lineWidth = 0.3 * u; ctx.strokeRect(12 * u, 12 * u, W - 24 * u, H - 24 * u)
  round(ctx, paper, 17 * u, H * 0.27, 66 * u, H * 0.46, 0)
  block(ctx, [[f.grade, 4.6 * u, { color: mix(main, DARK, 0.1), maxLines: 1 }], [f.title, 15 * u, { color: main, family: 'abhaya', maxLines: 2 }], [f.subtitle, 4.3 * u, { color: '#30343f', bold: false, maxLines: 2 }]], W / 2, H * 0.28, H * 0.61, 62 * u, { gap: 1.2 * u })
  block(ctx, [[f.name, 4.3 * u, { color: main, maxLines: 1 }], [f.footer, 3.3 * u, { color: '#30343f', bold: false, maxLines: 1 }]], W / 2, H * 0.62, H * 0.72, 60 * u, { gap: 0 })
}

function blueprint({ ctx, W, H, u, main, accent, f }) {
  rect(ctx, main, 0, 0, W, H)
  for (let i = 0; i * 2 * u < Math.max(W, H); i++) { const c = `rgba(255,255,255,${i % 5 ? 0.06 : 0.16})`; rect(ctx, c, i * 2 * u, 0, 0.12 * u, H); rect(ctx, c, 0, i * 2 * u, W, 0.12 * u) }
  const cx = 64 * u; const cy = H * 0.31; const r = Math.min(24 * u, H * 0.2)
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 0.35 * u
  for (const k of [1, 0.62]) { ctx.beginPath(); ctx.arc(cx, cy, r * k, 0, Math.PI * 2); ctx.stroke() }
  ctx.beginPath(); for (let i = 0; i < 7; i++) { const a = (i * Math.PI) / 3; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) } ctx.stroke()
  ctx.save(); ctx.setLineDash([1.6 * u, 0.8 * u]); ctx.beginPath(); ctx.moveTo(cx - r * 1.3, cy); ctx.lineTo(cx + r * 1.3, cy); ctx.moveTo(cx, cy - r * 1.25); ctx.lineTo(cx, cy + r * 1.25); ctx.stroke(); ctx.restore()
  ctx.strokeStyle = accent; ctx.lineWidth = 0.55 * u; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r * Math.cos(-Math.PI / 3), cy + r * Math.sin(-Math.PI / 3)); ctx.moveTo(cx + r * 0.3, cy); ctx.arc(cx, cy, r * 0.3, 0, -Math.PI / 3, true); ctx.stroke()
  disc(ctx, accent, cx, cy, 0.9 * u); disc(ctx, accent, cx + r / 2, cy - r * 0.866, 0.9 * u)
  ctx.strokeStyle = WHITE; ctx.lineWidth = 0.4 * u; ctx.strokeRect(5 * u, 5 * u, W - 10 * u, H - 10 * u)
  block(ctx, [[f.title, 17 * u, { color: WHITE, family: 'stick', maxLines: 2 }], [f.subtitle, 4.6 * u, { color: accent, maxLines: 2 }]], 10 * u, H * 0.53, H * 0.8, 80 * u, { align: 'left', anchor: 'bottom' })
  const y = H * 0.83; const b = H - 5 * u
  rect(ctx, mix(main, DARK, 0.25), 5 * u, y, W - 10 * u, b - y); ctx.strokeStyle = WHITE; ctx.strokeRect(5 * u, y, W - 10 * u, b - y); ctx.beginPath(); ctx.moveTo(62 * u, y); ctx.lineTo(62 * u, b); ctx.stroke()
  block(ctx, [[f.name, 4.1 * u, { color: WHITE, maxLines: 1 }], [f.footer, 3.2 * u, { color: 'rgba(255,255,255,.85)', bold: false, maxLines: 1 }]], 9 * u, y + u, b - u, 50 * u, { align: 'left', gap: 0 })
  block(ctx, [[f.grade, 5 * u, { color: accent, family: 'stick', maxLines: 2 }]], 78.5 * u, y + u, b - u, 29 * u)
}

function halftone({ ctx, W, H, u, main, accent, f }) {
  rect(ctx, accent, 0, 0, W, H)
  const step = 3.2 * u
  for (let y = 0, j = 0; y < H * 0.66; y += step * 0.87, j++) for (let x = (j % 2) * (step / 2); x < W + step; x += step) { const k = 1 - y / (H * 0.62) + (x / W - 0.6) * 0.45; if (k > 0.04) disc(ctx, main, x, y, Math.min(step * 0.62, step * 0.6 * k)) }
  ctx.fillStyle = main; ctx.beginPath(); ctx.moveTo(0, H * 0.53); ctx.lineTo(W, H * 0.41); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill()
  ctx.save(); ctx.translate(7 * u, H * 0.505); ctx.rotate(Math.atan2(-H * 0.12, W)); if (f.grade) { round(ctx, WHITE, 0, -5 * u, 46 * u, 10 * u, 0) } ctx.restore()
  block(ctx, [[f.grade, 5 * u, { color: main, maxLines: 1 }]], 30 * u, H * 0.478 - 4 * u, H * 0.478 + 4 * u, 38 * u)
  block(ctx, [[f.title, 17 * u, { color: WHITE, family: 'gemunu', maxLines: 2 }], [f.subtitle, 4.8 * u, { color: accent, maxLines: 2 }]], 7 * u, H * 0.56, H * 0.84, 86 * u, { align: 'left', gap: u })
  block(ctx, [[f.name, 4.2 * u, { color: WHITE, maxLines: 1 }], [f.footer, 3.4 * u, { color: 'rgba(255,255,255,.85)', bold: false, maxLines: 1 }]], 7 * u, H * 0.86, H * 0.97, 86 * u, { align: 'left', gap: 0 })
}

function facets({ ctx, W, H, u, main, accent, paper, f }) {
  rect(ctx, paper, 0, 0, W, H)
  const cols = 6; const rows = 5; const cw = W / cols; const rh = (H * (H < W * 1.2 ? 0.42 : 0.5)) / rows
  const pt = (c, r) => { const edge = c === 0 || c === cols || r === 0; const n = Math.sin(c * 12.9 + r * 78.2) * 43758.5; const a = n - Math.floor(n); const b = (n * 7.3) - Math.floor(n * 7.3); return [c * cw + (edge ? 0 : (a - 0.5) * cw * 0.7), r * rh + (r === 0 ? 0 : (b - 0.5) * rh * 0.8)] }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (const t of [0, 1]) {
    const p = t ? [pt(c + 1, r), pt(c + 1, r + 1), pt(c, r + 1)] : [pt(c, r), pt(c + 1, r), pt(c, r + 1)]
    const k = (c + t * 0.6) / cols; const n = Math.abs(Math.sin(c * 3.7 + r * 5.1 + t * 2.3))
    const color = mix(mix(main, accent, k * 0.95), n > 0.5 ? WHITE : DARK, Math.abs(n - 0.5) * 0.4)
    ctx.fillStyle = ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath(); p.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill(); ctx.stroke()
  }
  block(ctx, [[f.title, 16 * u, { color: main, family: 'yaldevi', maxLines: 2 }], [f.subtitle, 4.6 * u, { color: '#30343f', bold: false, maxLines: 2 }]], 7 * u, H * (H < W * 1.2 ? 0.5 : 0.575), H * 0.82, 86 * u, { align: 'left', gap: u })
  rect(ctx, main, 7 * u, H * 0.84, 86 * u, 0.3 * u)
  block(ctx, [[f.name, 4.2 * u, { color: main, maxLines: 1 }], [f.footer, 3.3 * u, { color: '#30343f', bold: false, maxLines: 1 }]], 7 * u, H * 0.855, H * 0.965, 54 * u, { align: 'left', gap: 0 })
  block(ctx, [[f.grade, 5.4 * u, { color: main, family: 'yaldevi', maxLines: 2 }]], 93 * u, H * 0.855, H * 0.965, 30 * u, { align: 'right' })
}

function arch({ ctx, W, H, u, main, accent, paper, f }) {
  rect(ctx, mix(paper, accent, 0.18), 0, 0, W, H)
  const base = H * 0.8
  const shape = (r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(W / 2 - r, base); ctx.lineTo(W / 2 - r, H * 0.08 + 43 * u); ctx.arc(W / 2, H * 0.08 + 43 * u, r, Math.PI, 0); ctx.lineTo(W / 2 + r, base); ctx.fill() }
  shape(43 * u, accent); shape(40 * u, paper); shape(38.5 * u, main)
  const top = H * 0.08
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, base); ctx.clip(); shape(38.5 * u, main)
  glow(ctx, W / 2, top + 17 * u, 24 * u, accent + '66'); disc(ctx, accent, W / 2, top + 17 * u, 6.5 * u); ctx.restore()
  block(ctx, [[f.title, 14 * u, { color: WHITE, family: 'abhaya', maxLines: 2 }], [f.subtitle, 4.3 * u, { color: accent, maxLines: 2 }]], W / 2, top + 27 * u, base - 13 * u, 66 * u, { gap: u })
  block(ctx, [[f.grade, 5 * u, { color: WHITE, family: 'abhaya', maxLines: 1 }]], W / 2, base - 12 * u, base - 3 * u, 60 * u)
  block(ctx, [[f.name, 4.6 * u, { color: main, maxLines: 1 }], [f.footer, 3.5 * u, { color: '#30343f', bold: false, maxLines: 1 }]], W / 2, base + u, H * 0.975, 84 * u, { gap: 0 })
}

function cubes({ ctx, W, H, u, main, accent, f }) {
  rect(ctx, main, 0, 0, W, H)
  const s = 8.35 * u; const dx = s * 0.866
  const face = (color, pts) => { ctx.fillStyle = ctx.strokeStyle = color; ctx.lineWidth = 0.6; ctx.beginPath(); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill(); ctx.stroke() }
  const top = H * 0.6
  for (let r = 0; top + r * s * 1.5 < H + s * 2; r++) for (let c = -1; c * dx * 2 < W + dx * 2; c++) {
    if (r === 0 && (c * 5 + 2) % 3 === 0) continue
    const x = c * dx * 2 + (r % 2 ? dx : 0); const y = top + r * s * 1.5
    const hot = (r * 3 + c * 5) % 7 === 0
    const a = hot ? accent : mix(main, WHITE, 0.3)
    face(a, [[x, y - s], [x + dx, y - s / 2], [x, y], [x - dx, y - s / 2]])
    face(mix(hot ? accent : main, hot ? DARK : WHITE, hot ? 0.18 : 0.14), [[x - dx, y - s / 2], [x, y], [x, y + s], [x - dx, y + s / 2]])
    face(mix(hot ? accent : main, DARK, 0.35), [[x + dx, y - s / 2], [x, y], [x, y + s], [x + dx, y + s / 2]])
  }
  block(ctx, [[f.grade, 5 * u, { color: accent, maxLines: 1 }], [f.title, 17 * u, { color: WHITE, family: 'gemunu', maxLines: 2 }], [f.subtitle, 4.8 * u, { color: 'rgba(255,255,255,.88)', bold: false, maxLines: 2 }]], 7 * u, H * 0.06, H * 0.5, 86 * u, { align: 'left', anchor: 'top', gap: 1.4 * u })
  round(ctx, WHITE, 7 * u, H * 0.84, 86 * u, H * 0.11, 2 * u)
  block(ctx, [[f.name, 4.2 * u, { color: main, maxLines: 1 }], [f.footer, 3.3 * u, { color: '#30343f', bold: false, maxLines: 1 }]], W / 2, H * 0.845, H * 0.945, 78 * u, { gap: 0 })
}

export const LAYOUTS2 = {
  aurora: [tr('ධ්‍රැව එළි'), aurora], deco: [tr('රන් රාමුව'), deco], papercut: [tr('කඩදාසි කැපුම්'), papercut], botanic: [tr('කොළ අතු'), botanic], blueprint: [tr('සැලැස්ම'), blueprint],
  halftone: [tr('තිත් රටාව'), halftone], facets: [tr('පළිඟු'), facets], arch: [tr('ආරුක්කුව'), arch], cubes: [tr('ඝනක'), cubes],
}
