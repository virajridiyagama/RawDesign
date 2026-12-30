import { tr } from './i18n.js'
import { block, disc, mix, photoBox, photoCircle, rect, round } from './canvas.js'

// Each layout gets: ctx, size (W, H), u = 1% of the width, colours, fields f, optional photo img, cover (A4) or not.
const WHITE = '#ffffff'
const INK = '#222222'

function board({ ctx, W, H, u, main, accent, f, img, cover }) {
  rect(ctx, '#8a5a32', 0, 0, W, H)
  rect(ctx, '#a87443', 0, 0, W, u)
  const m = 3.4 * u
  rect(ctx, main, m, m, W - m * 2, H - m * 2)
  ctx.save()
  ctx.beginPath(); ctx.rect(m, m, W - m * 2, H - m * 2); ctx.clip()
  // wiped chalk
  ctx.strokeStyle = 'rgba(255,255,255,.035)'; ctx.lineWidth = 9 * u; ctx.lineCap = 'round'
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo((8 + i * 6) * u, H * (0.16 + i * 0.17)); ctx.lineTo((66 + i * 6) * u, H * (0.1 + i * 0.17)); ctx.stroke() }
  // chalk drawings in the corners
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.4 * u; ctx.lineJoin = 'round'
  const by = H * (cover ? 0.6 : 0.58)
  ctx.beginPath(); ctx.moveTo(9 * u, by + 14 * u); ctx.lineTo(9 * u, by); ctx.lineTo(23 * u, by + 14 * u); ctx.closePath(); ctx.stroke()
  ctx.strokeRect(9 * u, by + 12 * u, 2 * u, 2 * u)
  ctx.beginPath(); ctx.arc(84 * u, by + 7 * u, 7 * u, 0, Math.PI * 2); ctx.moveTo(84 * u, by + 7 * u); ctx.lineTo(91 * u, by + 7 * u); ctx.moveTo(84 * u, by + 7 * u); ctx.lineTo(80.5 * u, by + u); ctx.stroke()
  ctx.restore()

  block(ctx, [[f.title, 17 * u, { color: WHITE, family: 'gemunu', maxLines: 2 }], [f.subtitle, 5 * u, { color: accent, maxLines: 2 }]], W / 2, H * 0.07, H * (img ? 0.37 : 0.46), 80 * u)
  const s = (cover ? 42 : 32) * u
  const cy = H * 0.56
  if (img) {
    ctx.save()
    ctx.translate(W / 2, cy); ctx.rotate(-0.035)
    rect(ctx, WHITE, -s / 2 - 1.5 * u, -s / 2 - 1.5 * u, s + 3 * u, s + 4.5 * u)
    photoBox(ctx, img, -s / 2, -s / 2, s, s)
    ctx.restore()
  }
  block(ctx, [[f.grade, 6 * u, { color: accent, family: 'gemunu', maxLines: 1 }], [f.name, 4.6 * u, { color: WHITE, maxLines: 1 }]], W / 2, img ? cy + s / 2 + 4.5 * u : H * 0.54, H * 0.87, img ? 76 * u : 50 * u)
  block(ctx, [[f.footer, 3.6 * u, { color: 'rgba(255,255,255,.85)', bold: false, maxLines: 1 }]], W / 2, H * 0.875, H - m - 1.5 * u, 80 * u)
  round(ctx, WHITE, 70 * u, H - m - 1.2 * u, 9 * u, 1.4 * u, 0.6 * u)
  round(ctx, accent, 81 * u, H - m - 1.2 * u, 6 * u, 1.4 * u, 0.6 * u)
}

function pencil(ctx, x, y, len, w, angle, main, accent) {
  ctx.save()
  ctx.translate(x, y); ctx.rotate(angle)
  rect(ctx, accent, 0, -w / 2, len, w)
  rect(ctx, mix(accent, '#ffffff', 0.35), 0, -w / 6, len, w / 3)
  rect(ctx, '#c9ced6', len, -w / 2, w * 0.6, w)
  round(ctx, '#d9536a', len + w * 0.6, -w / 2, w * 0.8, w, [0, w * 0.35, w * 0.35, 0])
  ctx.fillStyle = '#f0d3a8'; ctx.beginPath(); ctx.moveTo(0, -w / 2); ctx.lineTo(-w * 1.5, 0); ctx.lineTo(0, w / 2); ctx.fill()
  ctx.fillStyle = main; ctx.beginPath(); ctx.moveTo(-w, -w / 6); ctx.lineTo(-w * 1.5, 0); ctx.lineTo(-w, w / 6); ctx.fill()
  ctx.restore()
}

function notebook({ ctx, W, H, u, main, accent, f, img, cover }) {
  rect(ctx, '#fcfdff', 0, 0, W, H)
  for (let y = 7 * u; y < H; y += 4 * u) rect(ctx, '#bfd6ee', 0, y, W, 0.2 * u)
  rect(ctx, '#e05a5a', 13 * u, 0, 0.35 * u, H)
  for (const y of [0.12, 0.5, 0.88]) disc(ctx, '#d5dbe4', 6 * u, H * y, 2.2 * u)

  const top = H * (cover ? 0.11 : 0.08)
  const h = H * (cover ? 0.36 : 0.4)
  round(ctx, main, 19 * u, top, 74 * u, h, 2.5 * u)
  ctx.strokeStyle = accent; ctx.lineWidth = 0.5 * u
  ctx.beginPath(); ctx.roundRect(21 * u, top + 2 * u, 70 * u, h - 4 * u, 1.4 * u); ctx.stroke()
  block(ctx, [[f.title, 17 * u, { color: WHITE, family: 'gemunu', maxLines: 2 }], [f.subtitle, 4.6 * u, { color: mix(accent, WHITE, 0.4), maxLines: 2 }]], 56 * u, top + 3.5 * u, top + h - 3.5 * u, 62 * u)

  const y0 = top + h + 5 * u
  const y1 = H * 0.86
  const s = Math.min(34 * u, y1 - y0 - 3 * u)
  if (img) {
    ctx.save()
    ctx.translate(92 * u - s / 2, (y0 + y1) / 2); ctx.rotate(0.04)
    rect(ctx, '#d5dbe4', -s / 2 - 1.4 * u, -s / 2 - 1.4 * u, s + 2.8 * u, s + 2.8 * u)
    rect(ctx, WHITE, -s / 2 - 1.2 * u, -s / 2 - 1.2 * u, s + 2.4 * u, s + 2.4 * u)
    photoBox(ctx, img, -s / 2, -s / 2, s, s)
    ctx.globalAlpha = 0.75
    rect(ctx, accent, -7 * u, -s / 2 - 3 * u, 14 * u, 3.6 * u)
    ctx.restore()
  } else pencil(ctx, 66 * u, y1 - u, 26 * u, 4 * u, -0.6, main, accent)
  block(ctx, [[f.grade, 7 * u, { color: main, family: 'gemunu', maxLines: 2 }], [f.name, 4.6 * u, { color: INK, maxLines: 2 }]], 19 * u, y0, y1, img ? 70 * u - s : 46 * u, { align: 'left' })
  block(ctx, [[f.footer, 3.5 * u, { color: main, maxLines: 1 }]], 19 * u, H * 0.89, H * 0.97, 74 * u, { align: 'left' })
}

function rays({ ctx, W, H, u, main, accent, paper, f, img, cover }) {
  const cx = W / 2
  const cy = H * 0.57
  const r = (cover ? 25 : 19) * u
  rect(ctx, main, 0, 0, W, H)
  ctx.fillStyle = mix(main, WHITE, 0.09)
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * H * 2, cy + Math.sin(a) * H * 2); ctx.lineTo(cx + Math.cos(a + 0.175) * H * 2, cy + Math.sin(a + 0.175) * H * 2); ctx.fill()
  }
  ctx.fillStyle = paper
  ctx.beginPath(); ctx.ellipse(cx, H * 1.12, W * 0.85, H * 0.36, 0, 0, Math.PI * 2); ctx.fill()
  disc(ctx, mix(main, accent, 0.45), cx, cy, r + 2.4 * u)
  disc(ctx, accent, cx, cy, r)
  if (img) photoCircle(ctx, img, cx, cy, r - 1.5 * u, WHITE)
  else block(ctx, [[f.grade, 8 * u, { color: main, family: 'gemunu', maxLines: 3 }]], cx, cy - r * 0.7, cy + r * 0.7, r * 1.5)
  block(ctx, [[f.title, 17 * u, { color: WHITE, family: 'gemunu', maxLines: 2 }], [f.subtitle, 4.8 * u, { color: accent, maxLines: 2 }]], cx, H * 0.045, cy - r - 4 * u, 86 * u)
  block(ctx, [[img && f.grade, 5.4 * u, { color: main, family: 'gemunu', maxLines: 1 }], [f.name, 4.6 * u, { color: INK, maxLines: 1 }], [f.footer, 3.5 * u, { color: main, bold: false, maxLines: 1 }]], cx, Math.max(cy + r + 3.5 * u, H * 0.795), H * 0.97, 74 * u)
}

function magazine({ ctx, W, H, u, main, accent, f, img }) {
  rect(ctx, main, 0, 0, W, H)
  if (img) {
    photoBox(ctx, img, 0, 0, W, H * 0.64)
    const g = ctx.createLinearGradient(0, H * 0.28, 0, H * 0.645)
    g.addColorStop(0, main + '00'); g.addColorStop(1, main)
    ctx.fillStyle = g; ctx.fillRect(0, H * 0.27, W, H * 0.38)
  } else {
    disc(ctx, mix(main, WHITE, 0.08), W * 0.82, H * 0.16, 46 * u)
    disc(ctx, mix(main, WHITE, 0.16), W * 0.88, H * 0.13, 32 * u)
    disc(ctx, accent, W * 0.93, H * 0.1, 18 * u)
  }
  if (f.grade) {
    ctx.font = `700 ${4.4 * u}px "Noto Sans Sinhala"`
    const w = Math.min(ctx.measureText(f.grade).width + 6 * u, 70 * u)
    rect(ctx, accent, 0, 7 * u, w + 7 * u, 9 * u)
    block(ctx, [[f.grade, 4.4 * u, { color: main, maxLines: 1 }]], 7 * u, 7 * u, 16 * u, 64 * u, { align: 'left' })
  }
  block(ctx, [[f.title, 17 * u, { color: WHITE, family: 'abhaya', maxLines: 3 }], [f.subtitle, 4.6 * u, { color: accent, bold: false, maxLines: 2 }]], 7 * u, H * (img ? 0.47 : 0.3), H * 0.83, 86 * u, { align: 'left', anchor: 'bottom' })
  rect(ctx, 'rgba(255,255,255,.4)', 7 * u, H * 0.855, 86 * u, 0.2 * u)
  block(ctx, [[f.name, 4.4 * u, { color: WHITE, maxLines: 1 }], [f.footer, 3.4 * u, { color: 'rgba(255,255,255,.8)', bold: false, maxLines: 1 }]], 7 * u, H * 0.865, H * 0.975, 86 * u, { align: 'left' })
}

function tiles({ ctx, H, u, main, accent, paper, f, img, cover, W }) {
  rect(ctx, paper, 0, 0, W, H)
  const t = 20 * u
  const rows = cover ? 3 : 2
  const soft = mix(main, paper, 0.72)
  // [background, shape colour, shape]: 0-3 quarter circle by corner, 4 disc, 5 half
  const set = [[main, accent, 0], [accent, main, 4], [soft, main, 2], [main, paper, 1], [accent, paper, 3], [soft, accent, 4], [main, soft, 3], [accent, main, 0], [soft, main, 5], [main, accent, 2], [accent, paper, 2], [main, accent, 5], [soft, accent, 1], [accent, main, 3], [main, paper, 4]]
  for (let i = 0; i < rows * 5; i++) {
    const x = (i % 5) * t
    const y = Math.floor(i / 5) * t
    const [bg, fg, s] = set[i]
    rect(ctx, bg, x, y, t + 1, t + 1)
    if (s === 4) disc(ctx, fg, x + t / 2, y + t / 2, t * 0.3)
    else if (s === 5) { ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(x + t / 2, y + t, t / 2, Math.PI, 0); ctx.fill() }
    else { ctx.fillStyle = fg; ctx.beginPath(); const px = x + (s % 2) * t; const py = y + (s > 1) * t; ctx.moveTo(px, py); ctx.arc(px, py, t, [0, Math.PI / 2, -Math.PI / 2, Math.PI][s], [Math.PI / 2, Math.PI, 0, Math.PI * 1.5][s]); ctx.fill() }
  }
  if (img) photoBox(ctx, img, 3 * t, 0, 2 * t, 2 * t)
  const top = rows * t
  block(ctx, [[f.title, 17 * u, { color: main, family: 'gemunu', maxLines: 2 }], [f.subtitle, 4.6 * u, { color: INK, bold: false, maxLines: 2 }]], 7 * u, top + 3 * u, H * 0.79, 86 * u, { align: 'left', anchor: 'top' })
  rect(ctx, main, 0, H * 0.81, W, H * 0.19)
  rect(ctx, accent, 0, H * 0.81, 2.6 * u, H * 0.19)
  block(ctx, [[f.grade, 5.6 * u, { color: accent, family: 'gemunu', maxLines: 1 }], [f.name, 4.2 * u, { color: WHITE, maxLines: 1 }], [f.footer, 3.3 * u, { color: 'rgba(255,255,255,.85)', bold: false, maxLines: 1 }]], 7 * u, H * 0.82, H * 0.99, 86 * u, { align: 'left', gap: 0 })
}

function wave({ ctx, W, H, u, main, accent, paper, f, img, cover }) {
  rect(ctx, paper, 0, 0, W, H)
  disc(ctx, mix(accent, paper, 0.75), W * 0.92, H * 0.05, 24 * u)
  disc(ctx, mix(main, paper, 0.88), W * 0.03, H * 0.36, 16 * u)
  const layer = (color, y, a, shift) => {
    ctx.fillStyle = color
    ctx.beginPath(); ctx.moveTo(0, H)
    for (let x = 0; x <= W; x += W / 60) ctx.lineTo(x, y + Math.sin((x / W) * Math.PI * 2 + shift) * a)
    ctx.lineTo(W, H); ctx.fill()
  }
  layer(mix(accent, paper, 0.45), H * 0.55, 5 * u, 0.4)
  layer(accent, H * 0.585, 4.4 * u, 1.3)
  layer(main, H * 0.625, 4 * u, 2.3)
  const r = (cover ? 19 : 15) * u
  if (img) photoCircle(ctx, img, W / 2, H * 0.52, r, WHITE)
  block(ctx, [[f.title, 17 * u, { color: main, family: 'gemunu', maxLines: 2 }], [f.subtitle, 4.6 * u, { color: INK, bold: false, maxLines: 2 }]], W / 2, H * 0.05, img ? H * 0.52 - r - 2 * u : H * 0.48, 84 * u)
  block(ctx, [[f.grade, 6.4 * u, { color: accent, family: 'gemunu', maxLines: 1 }], [f.name, 4.6 * u, { color: WHITE, maxLines: 1 }]], W / 2, H * 0.7, H * 0.87, 80 * u)
  block(ctx, [[f.footer, 3.5 * u, { color: 'rgba(255,255,255,.85)', bold: false, maxLines: 1 }]], W / 2, H * 0.885, H * 0.965, 80 * u)
}

// Looks like a multiple-choice answer sheet.
function omr({ ctx, W, H, u, main, accent, f, img }) {
  rect(ctx, WHITE, 0, 0, W, H)
  rect(ctx, mix(main, WHITE, 0.92), 74 * u, 0, 26 * u, H)
  const rows = Math.floor((H - 12 * u) / (6 * u))
  for (let i = 0; i < rows; i++) {
    for (let k = 0; k < 4; k++) {
      const x = (79 + k * 5.3) * u
      const y = 7.5 * u + i * 6 * u
      if (k === (i * 7 + 2) % 4) disc(ctx, i % 5 === 3 ? accent : main, x, y, 1.9 * u)
      else { ctx.strokeStyle = mix(main, WHITE, 0.45); ctx.lineWidth = 0.3 * u; ctx.beginPath(); ctx.arc(x, y, 1.75 * u, 0, Math.PI * 2); ctx.stroke() }
    }
  }
  const x = 7 * u
  rect(ctx, accent, x, 7 * u, 16 * u, 1.6 * u)
  block(ctx, [[f.grade, 9 * u, { color: main, family: 'gemunu', maxLines: 1 }]], x, 10 * u, 24 * u, 62 * u, { align: 'left' })
  block(ctx, [[f.title, 17 * u, { color: INK, family: 'gemunu', maxLines: 3 }], [f.subtitle, 4.4 * u, { color: '#4b5563', bold: false, maxLines: 2 }]], x, 25 * u, H * (img ? 0.55 : 0.72), 62 * u, { align: 'left', anchor: 'top' })
  if (img) photoBox(ctx, img, x, H * 0.57, 62 * u, H * 0.24, 1.2 * u)
  rect(ctx, main, x, H * 0.84, 62 * u, 0.5 * u)
  block(ctx, [[f.name, 4.6 * u, { color: main, maxLines: 1 }], [f.footer, 3.4 * u, { color: '#4b5563', bold: false, maxLines: 1 }]], x, H * 0.85, H * 0.97, 62 * u, { align: 'left' })
}

function atom({ ctx, W, H, u, main, accent, f, img, cover }) {
  const cx = W / 2
  const cy = H * 0.55
  const deep = mix(main, '#000000', 0.45)
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, H * 0.65)
  g.addColorStop(0, mix(main, WHITE, 0.12)); g.addColorStop(1, deep)
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 46; i++) disc(ctx, `rgba(255,255,255,${0.12 + (i % 4) * 0.08})`, ((i * 37.7) % 100) * u, ((i * 61.3) % 100) * H / 100, (0.15 + (i % 3) * 0.12) * u)
  const R = (cover ? 40 : 28) * u
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3
    ctx.strokeStyle = i === 1 ? accent : 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.35 * u
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.42, a, 0, Math.PI * 2); ctx.stroke()
    const t = 0.5 + i * 2.2
    const ex = Math.cos(t) * R
    const ey = Math.sin(t) * R * 0.42
    disc(ctx, i === 1 ? WHITE : accent, cx + ex * Math.cos(a) - ey * Math.sin(a), cy + ex * Math.sin(a) + ey * Math.cos(a), 1.5 * u)
  }
  const r = (cover ? 19 : 14) * u
  if (img) photoCircle(ctx, img, cx, cy, r, accent)
  else {
    disc(ctx, accent, cx, cy, r * 0.85)
    block(ctx, [[f.grade, 7 * u, { color: deep, family: 'gemunu', maxLines: 3 }]], cx, cy - r * 0.62, cy + r * 0.62, r * 1.35)
  }
  block(ctx, [[f.title, 17 * u, { color: WHITE, family: 'gemunu', maxLines: 2 }], [f.subtitle, 4.6 * u, { color: accent, maxLines: 2 }]], cx, H * 0.04, cy - R * 0.9 - u, 86 * u)
  block(ctx, [[img && f.grade, 5.4 * u, { color: accent, family: 'gemunu', maxLines: 1 }], [f.name, 4.6 * u, { color: WHITE, maxLines: 1 }], [f.footer, 3.4 * u, { color: 'rgba(255,255,255,.8)', bold: false, maxLines: 1 }]], cx, cy + R * 0.9 + u, H * 0.975, 84 * u, { gap: 0 })
}

function petal(ctx, w, h) {
  ctx.beginPath(); ctx.moveTo(0, 0)
  ctx.bezierCurveTo(-w * 0.75, -h * 0.35, -w * 0.45, -h * 0.75, 0, -h)
  ctx.bezierCurveTo(w * 0.45, -h * 0.75, w * 0.75, -h * 0.35, 0, 0)
}

// Lotus-petal borders in the spirit of temple paintings.
function lotus({ ctx, W, H, u, main, accent, paper, f, img, cover }) {
  rect(ctx, paper, 0, 0, W, H)
  const n = 14
  const w = W / n
  const band = (y, dir) => {
    for (const [off, color, h] of [[0.5, accent, 7.6 * u], [0, main, 6.4 * u]]) {
      for (let i = 0; i <= n; i++) {
        ctx.save(); ctx.translate((i + off) * w, y); ctx.scale(1, dir)
        petal(ctx, w * 0.98, h); ctx.fillStyle = color; ctx.fill()
        if (color === main) { petal(ctx, w * 0.5, h * 0.62); ctx.fillStyle = mix(main, paper, 0.75); ctx.fill() }
        ctx.restore()
      }
    }
    rect(ctx, main, 0, dir < 0 ? y - 2 * u : y, W, 2 * u)
  }
  band(2 * u, -1)
  band(H - 2 * u, 1)

  const cx = W / 2
  const cy = H * 0.54
  const R = (cover ? 27 : 18.5) * u
  for (const [count, len, turn, color] of [[16, R, 0, mix(accent, paper, 0.35)], [16, R * 0.92, Math.PI / 16, main], [16, R * 0.84, 0, accent]]) {
    for (let i = 0; i < count; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(turn + (i * Math.PI * 2) / count)
      petal(ctx, len * 0.36, len); ctx.fillStyle = color; ctx.fill()
      ctx.strokeStyle = paper; ctx.lineWidth = 0.25 * u; ctx.stroke(); ctx.restore()
    }
  }
  const r = R * 0.62
  disc(ctx, paper, cx, cy, r + u)
  disc(ctx, main, cx, cy, r)
  if (img) photoCircle(ctx, img, cx, cy, r, paper)
  else block(ctx, [[f.grade, 7 * u, { color: WHITE, family: 'abhaya', maxLines: 3 }]], cx, cy - r * 0.7, cy + r * 0.7, r * 1.45)
  block(ctx, [[f.title, 17 * u, { color: main, family: 'abhaya', maxLines: 2 }], [f.subtitle, 4.6 * u, { color: INK, bold: false, maxLines: 2 }]], cx, 10.5 * u, cy - R - u, 84 * u)
  block(ctx, [[img && f.grade, 5.6 * u, { color: main, family: 'abhaya', maxLines: 1 }], [f.name, 4.6 * u, { color: INK, maxLines: 1 }], [f.footer, 3.4 * u, { color: main, bold: false, maxLines: 1 }]], cx, cy + R + u, H - 10.5 * u, 80 * u, { gap: 0 })
}

function ribbon({ ctx, W, H, u, main, accent, f, img, cover }) {
  rect(ctx, main, 0, 0, W, H)
  ctx.strokeStyle = mix(main, WHITE, 0.1); ctx.lineWidth = 1.2 * u
  for (let x = -H; x < W; x += 5 * u) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + H, 0); ctx.stroke() }
  const y0 = H * 0.06
  const y1 = H * 0.87
  round(ctx, WHITE, 9 * u, y0, 82 * u, y1 - y0, 2 * u)
  const ry = H * (cover ? 0.4 : 0.38)
  const rh = 11 * u
  const dark = mix(accent, '#000000', 0.4)
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(W / 2, ry); ctx.scale(s, 1)
    ctx.fillStyle = mix(accent, '#000000', 0.18)
    ctx.beginPath(); ctx.moveTo(38 * u, 3 * u); ctx.lineTo(49 * u, 3 * u); ctx.lineTo(45.5 * u, 3 * u + rh / 2); ctx.lineTo(49 * u, 3 * u + rh); ctx.lineTo(38 * u, 3 * u + rh); ctx.fill()
    ctx.fillStyle = dark
    ctx.beginPath(); ctx.moveTo(38 * u, rh); ctx.lineTo(44 * u, rh); ctx.lineTo(38 * u, rh + 3 * u); ctx.fill()
    ctx.restore()
  }
  rect(ctx, accent, 6 * u, ry, 88 * u, rh)
  block(ctx, [[f.grade, 6.6 * u, { color: mix(main, '#000000', 0.3), family: 'gemunu', maxLines: 1 }]], W / 2, ry, ry + rh, 78 * u)
  block(ctx, [[f.title, 17 * u, { color: main, family: 'gemunu', maxLines: 2 }], [f.subtitle, 4.4 * u, { color: INK, bold: false, maxLines: 2 }]], W / 2, y0 + 2 * u, ry - u, 74 * u)
  const s = (cover ? 35 : 21) * u
  const py = ry + rh + (cover ? 6 : 4.5) * u
  if (img) {
    round(ctx, accent, W / 2 - s / 2 - 0.8 * u, py - 0.8 * u, s + 1.6 * u, s + 1.6 * u, 2.6 * u)
    photoBox(ctx, img, W / 2 - s / 2, py, s, s, 2 * u)
  } else {
    const r = s * 0.42
    const c = py + s / 2
    ctx.fillStyle = main
    ctx.beginPath()
    for (let i = 0; i < 48; i++) { const a = (i * Math.PI) / 24; const q = i % 2 ? r : r * 0.88; ctx.lineTo(W / 2 + Math.cos(a) * q, c + Math.sin(a) * q) }
    ctx.fill()
    ctx.strokeStyle = accent; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.arc(W / 2, c, r * 0.72, 0, Math.PI * 2); ctx.stroke()
    ctx.fillStyle = accent
    ctx.beginPath()
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2; const q = i % 2 ? r * 0.23 : r * 0.55; ctx.lineTo(W / 2 + Math.cos(a) * q, c + Math.sin(a) * q) }
    ctx.fill()
  }
  block(ctx, [[f.name, 4.8 * u, { color: main, maxLines: 1 }]], W / 2, py + s + u, y1 - u, 74 * u)
  block(ctx, [[f.footer, 3.8 * u, { color: WHITE, maxLines: 1 }]], W / 2, H * 0.885, H * 0.985, 84 * u)
}

export const LAYOUTS = {
  board: [tr('කළු ලෑල්ල'), board],
  notebook: [tr('අභ්‍යාස පොත'), notebook],
  rays: [tr('හිරු රැස්'), rays],
  magazine: [tr('සඟරාව'), magazine],
  tiles: [tr('හැඩතල'), tiles],
  wave: [tr('රැළි'), wave],
  omr: [tr('පිළිතුරු පත්‍රය'), omr],
  atom: [tr('පරමාණුව'), atom],
  lotus: [tr('නෙළුම්'), lotus],
  ribbon: [tr('රිබන්'), ribbon],
}
