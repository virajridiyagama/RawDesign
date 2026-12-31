import { tr } from '../i18n.js'
// Shapes are drawn inside a w x h box; icons are strokes on a 24 x 24 grid.
const poly = (...pts) => (p, w, h) => { pts.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x * w, y * h)); p.closePath() }
const regular = (n, inner = 1, turn = -Math.PI / 2) => {
  const count = inner === 1 ? n : n * 2
  return poly(...Array.from({ length: count }, (_, i) => {
    const r = inner !== 1 && i % 2 ? inner / 2 : 0.5
    const a = turn + (i * Math.PI * 2) / count
    return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]
  }))
}

const petals = (n, deep) => (p, w, h) => {
  const steps = n * 14
  for (let i = 0; i <= steps; i++) { const a = (i / steps) * Math.PI * 2; const r = 0.5 * (1 - deep + deep * Math.abs(Math.cos((n * a) / 2)) ** 0.6); p[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * r * w, h / 2 + Math.sin(a) * r * h) }
  p.closePath()
}
const smooth = (pts) => (p, w, h) => {
  const n = pts.length; const at = (i) => { const [x, y] = pts[(i + n) % n]; return [x * w, y * h] }
  p.moveTo(...at(0))
  for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]) }
  p.closePath()
}
export const SHAPES = {
  rect: (p, w, h) => p.rect(0, 0, w, h),
  round: (p, w, h) => p.roundRect(0, 0, w, h, Math.min(w, h) * 0.16),
  pill: (p, w, h) => p.roundRect(0, 0, w, h, Math.min(w, h) / 2),
  circle: (p, w, h) => p.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2),
  triangle: poly([0.5, 0], [1, 1], [0, 1]),
  rtriangle: poly([0, 0], [1, 1], [0, 1]),
  diamond: poly([0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]),
  pentagon: regular(5),
  hexagon: regular(6),
  star: regular(5, 0.42),
  burst: regular(16, 0.78),
  arrow: poly([0, 0.28], [0.6, 0.28], [0.6, 0], [1, 0.5], [0.6, 1], [0.6, 0.72], [0, 0.72]),
  plus: poly([0.35, 0], [0.65, 0], [0.65, 0.35], [1, 0.35], [1, 0.65], [0.65, 0.65], [0.65, 1], [0.35, 1], [0.35, 0.65], [0, 0.65], [0, 0.35], [0.35, 0.35]),
  half: (p, w, h) => { p.ellipse(w / 2, h, w / 2, h, 0, Math.PI, 0); p.closePath() },
  quarter: (p, w, h) => { p.moveTo(0, h); p.ellipse(0, h, w, h, 0, -Math.PI / 2, 0); p.closePath() },
  heart: (p, w, h) => { p.moveTo(w / 2, h); p.bezierCurveTo(-w * 0.35, h * 0.45, w * 0.08, -h * 0.25, w / 2, h * 0.22); p.bezierCurveTo(w * 0.92, -h * 0.25, w * 1.35, h * 0.45, w / 2, h); p.closePath() },
  bubble: (p, w, h) => { p.roundRect(0, 0, w, h * 0.8, Math.min(w, h) * 0.16); p.moveTo(w * 0.2, h * 0.78); p.lineTo(w * 0.2, h); p.lineTo(w * 0.42, h * 0.78); p.closePath() },
  banner: poly([0, 0], [1, 0], [0.9, 0.5], [1, 1], [0, 1], [0.1, 0.5]),
  arch: (p, w, h) => { const r = Math.min(w / 2, h); p.moveTo(0, h); p.lineTo(0, r); p.ellipse(w / 2, r, w / 2, r, 0, Math.PI, 0); p.lineTo(w, h); p.closePath() },
  ring: (p, w, h) => { p.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); p.closePath(); p.moveTo(w * 0.84, h / 2); p.ellipse(w / 2, h / 2, w * 0.34, h * 0.34, 0, Math.PI * 2, 0, true); p.closePath() },
  rainbow: (p, w, h) => { for (const [a, b] of [[1, 0.8], [0.68, 0.48], [0.36, 0.16]]) { p.moveTo(w / 2 - (w / 2) * a, h); p.ellipse(w / 2, h, (w / 2) * a, h * a, 0, Math.PI, 0); p.lineTo(w / 2 + (w / 2) * b, h); p.ellipse(w / 2, h, (w / 2) * b, h * b, 0, 0, Math.PI, true); p.closePath() } },
  spark: (p, w, h) => { p.moveTo(w / 2, 0); p.quadraticCurveTo(w * 0.56, h * 0.44, w, h / 2); p.quadraticCurveTo(w * 0.56, h * 0.56, w / 2, h); p.quadraticCurveTo(w * 0.44, h * 0.56, 0, h / 2); p.quadraticCurveTo(w * 0.44, h * 0.44, w / 2, 0); p.closePath() },
  flower: petals(8, 0.2), scallop: petals(14, 0.075), clover: petals(4, 0.27),
  blob: smooth([[0.52, 0.01], [0.86, 0.12], [0.99, 0.46], [0.87, 0.84], [0.5, 0.98], [0.13, 0.9], [0.02, 0.55], [0.16, 0.18]]),
  blob2: smooth([[0.36, 0.03], [0.7, 0.1], [0.97, 0.3], [0.93, 0.66], [0.68, 0.82], [0.46, 0.99], [0.12, 0.88], [0.05, 0.5]]),
  cloud: (p, w, h) => { p.moveTo(w * 0.2, h); p.bezierCurveTo(-w * 0.06, h, -w * 0.06, h * 0.5, w * 0.17, h * 0.5); p.bezierCurveTo(w * 0.14, h * 0.05, w * 0.5, -h * 0.16, w * 0.62, h * 0.24); p.bezierCurveTo(w * 0.8, h * 0.08, w * 0.94, h * 0.3, w * 0.87, h * 0.48); p.bezierCurveTo(w * 1.05, h * 0.52, w * 1.04, h, w * 0.8, h); p.closePath() },
  wave: (p, w, h) => { p.moveTo(0, h * 0.5); p.bezierCurveTo(w * 0.2, -h * 0.2, w * 0.36, h * 0.1, w * 0.52, h * 0.42); p.bezierCurveTo(w * 0.7, h * 0.78, w * 0.84, h * 0.5, w, h * 0.12); p.lineTo(w, h); p.lineTo(0, h); p.closePath() },
  hill: (p, w, h) => { p.moveTo(0, h * 0.6); p.bezierCurveTo(w * 0.3, -h * 0.2, w * 0.7, -h * 0.2, w, h * 0.6); p.lineTo(w, h); p.lineTo(0, h); p.closePath() },
  torn: (p, w, h) => { const n = 46; const z = (i) => (Math.sin(i * 12.9898) * 43758.5453) % 1; p.moveTo(0, h * 0.06); for (let i = 0; i <= n; i++) p.lineTo((w * i) / n, h * 0.035 + Math.abs(z(i + 1)) * h * 0.05 + Math.sin(i * 0.5) * h * 0.012); for (let i = n; i >= 0; i--) p.lineTo((w * i) / n, h * 0.965 - Math.abs(z(i + 90)) * h * 0.05 + Math.sin(i * 0.4) * h * 0.012); p.closePath() },
  tape: (p, w, h) => { const n = 5; p.moveTo(0, 0); p.lineTo(w, 0); for (let i = 0; i < n; i++) { p.lineTo(w - h * 0.1, (h * (i + 0.5)) / n); p.lineTo(w, (h * (i + 1)) / n) } p.lineTo(0, h); for (let i = n - 1; i >= 0; i--) { p.lineTo(h * 0.1, (h * (i + 0.5)) / n); p.lineTo(0, (h * i) / n) } p.closePath() },
  ticket: (p, w, h) => { const r = h * 0.16; const c = Math.min(w, h) * 0.1; p.moveTo(c, 0); p.lineTo(w - c, 0); p.quadraticCurveTo(w, 0, w, c); p.lineTo(w, h / 2 - r); p.arc(w, h / 2, r, -Math.PI / 2, Math.PI / 2, true); p.lineTo(w, h - c); p.quadraticCurveTo(w, h, w - c, h); p.lineTo(c, h); p.quadraticCurveTo(0, h, 0, h - c); p.lineTo(0, h / 2 + r); p.arc(0, h / 2, r, Math.PI / 2, -Math.PI / 2, true); p.lineTo(0, c); p.quadraticCurveTo(0, 0, c, 0); p.closePath() },
  slant: poly([0.14, 0], [1, 0], [0.86, 1], [0, 1]),
  shield: (p, w, h) => { p.moveTo(w / 2, 0); p.quadraticCurveTo(w * 0.76, h * 0.13, w, h * 0.13); p.bezierCurveTo(w * 1.02, h * 0.6, w * 0.82, h * 0.86, w / 2, h); p.bezierCurveTo(w * 0.18, h * 0.86, -w * 0.02, h * 0.6, 0, h * 0.13); p.quadraticCurveTo(w * 0.24, h * 0.13, w / 2, 0); p.closePath() },
  drop: (p, w, h) => { p.moveTo(w / 2, 0); p.bezierCurveTo(w * 0.62, h * 0.24, w, h * 0.44, w, h * 0.66); p.bezierCurveTo(w, h * 0.86, w * 0.78, h, w / 2, h); p.bezierCurveTo(w * 0.22, h, 0, h * 0.86, 0, h * 0.66); p.bezierCurveTo(0, h * 0.44, w * 0.38, h * 0.24, w / 2, 0); p.closePath() },
  leaf: (p, w, h) => { p.moveTo(0, h); p.bezierCurveTo(-w * 0.05, h * 0.3, w * 0.4, 0, w, 0); p.bezierCurveTo(w, h * 0.62, w * 0.66, h * 1.05, 0, h); p.closePath() },
  page: (p, w, h) => { const c = Math.min(w, h) * 0.2; p.moveTo(0, 0); p.lineTo(w - c, 0); p.lineTo(w, c); p.lineTo(w, h); p.lineTo(0, h); p.closePath() },
  squiggle: (p, w, h) => { const n = 60; const y = (i) => h / 2 + Math.sin((i / n) * Math.PI * 7) * h * 0.32; p.moveTo(0, y(0) - h * 0.16); for (let i = 0; i <= n; i++) p.lineTo((w * i) / n, y(i) - h * 0.16); for (let i = n; i >= 0; i--) p.lineTo((w * i) / n, y(i) + h * 0.16); p.closePath() },
  zigzag: (p, w, h) => { const n = 12; const y = (i) => (i % 2 ? h * 0.7 : 0); p.moveTo(0, 0); for (let i = 0; i <= n; i++) p.lineTo((w * i) / n, y(i)); for (let i = n; i >= 0; i--) p.lineTo((w * i) / n, y(i) + h * 0.3); p.closePath() },
  rays: (p, w, h) => { const n = 18; for (let i = 0; i < n; i++) { const a = (i * 2 * Math.PI) / n; const b = a + Math.PI / n; p.moveTo(w / 2, h / 2); p.lineTo(w / 2 + (Math.cos(a) * w) / 2, h / 2 + (Math.sin(a) * h) / 2); p.lineTo(w / 2 + (Math.cos(b) * w) / 2, h / 2 + (Math.sin(b) * h) / 2); p.closePath() } },
  dotgrid: (p, w, h) => { const s = Math.max(w, h) / 9; const r = s * 0.17; const nx = Math.max(1, Math.round(w / s)); const ny = Math.max(1, Math.round(h / s)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = ((i + 0.5) * w) / nx; const y = ((j + 0.5) * h) / ny; p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2) } },
  lines: (p, w, h) => { const n = Math.max(2, Math.round(h / (Math.max(w, h) / 14))); for (let i = 0; i < n; i++) p.rect(0, (h * (i + 0.5)) / n, w, h / n / 14) },
  grid: (p, w, h) => { const s = Math.max(w, h) / 14; const t = s / 22; for (let x = 0; x <= w + 1; x += s) p.rect(x - t / 2, 0, t, h); for (let y = 0; y <= h + 1; y += s) p.rect(0, y - t / 2, w, t) },
  checker: (p, w, h) => { const s = Math.max(w, h) / 10; for (let i = 0; i * s < w - 1; i++) for (let j = 0; j * s < h - 1; j++) if ((i + j) % 2 === 0) p.rect(i * s, j * s, Math.min(s, w - i * s), Math.min(s, h - j * s)) },
  confetti: (p, w, h) => { const z = (i) => Math.abs((Math.sin(i * 78.233) * 43758.5453) % 1); const m = Math.max(w, h); for (let i = 0; i < 44; i++) { const x = z(i + 1) * w; const y = z(i + 77) * h; const s = m * (0.008 + z(i + 9) * 0.012); if (i % 3) { const a = z(i + 33) * 3; const c = Math.cos(a) * s; const d = Math.sin(a) * s; p.moveTo(x - c, y - d); p.lineTo(x + d * 0.5, y - c * 0.5); p.lineTo(x + c, y + d); p.lineTo(x - d * 0.5, y + c * 0.5); p.closePath() } else { p.moveTo(x + s * 0.6, y); p.arc(x, y, s * 0.6, 0, Math.PI * 2) } } },
}
export const LINES = ['line', 'dash', 'dots']
export const MASKS = { rect: tr('කොටුව'), round: tr('රවුම් කොන්'), circle: tr('රවුම'), hexagon: tr('ෂඩාස්‍රය'), heart: tr('හදවත'), star: tr('තරුව'), arch: tr('ආරුක්කුව'), blob: 'Blob', flower: tr('මල'), scallop: tr('රැළි රවුම'), cloud: tr('වලාකුළ'), torn: tr('ඉරපු කඩදාසිය'), slant: tr('ඇල කොටුව'), shield: tr('පලිහ') }

export function shapePath(name, w, h) {
  const p = new Path2D()
  ;(SHAPES[name] || SHAPES.rect)(p, w, h)
  return p
}

export const ICONS = {
  book: 'M12 6C10 4.5 7 4 3 4v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14',
  pencil: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
  cap: 'M2 9l10-5 10 5-10 5zM6 11.5V17c3.5 2.7 8.5 2.7 12 0v-5.5M22 9v6',
  bulb: 'M9 18h6M10 21h4M8.5 15.5C6.5 14 5.5 12 5.5 9.5a6.5 6.5 0 0 1 13 0c0 2.5-1 4.500-3 6z',
  flask: 'M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7 15h10',
  atom: 'M10.800 12a1.200 1.200 0 1 0 2.400 0a1.200 1.200 0 1 0-2.400 0M2 12a10 4 0 1 0 20 0a10 4 0 1 0-20 0M7 3.340a10 4 60 1 0 10 17.320a10 4 60 1 0-10-17.320M17 3.340a10 4 120 1 0-10 17.320a10 4 120 1 0 10-17.320',
  globe: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9',
  ruler: 'M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l3 3M13 6l2 2',
  calc: 'M5 3h14v18H5zM8 6h8v4H8zM8.500 14h.01M12 14h.01M15.500 14h.01M8.500 17.500h.01M12 17.500h.01M15.500 17.500h.01',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6',
  clock: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 7v5l3.500 2',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  phone: 'M6 3h4l1.500 5-2.500 1.700a12 12 0 0 0 5.300 5.300L16 12.500l5 1.500v4a3 3 0 0 1-3 3C10 21 3 14 3 6a3 3 0 0 1 3-3z',
  pin: 'M12 21c4.500-5 7-8.500 7-11.500a7 7 0 0 0-14 0C5 12.500 7.500 16 12 21zM9.500 9.500a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0-5 0',
  bell: 'M6 17v-6a6 6 0 0 1 12 0v6l2 1.500H4zM10 21h4',
  music: 'M9 18V5l11-2v13M3 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0M14 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  leaf: 'M5 19C4 10 9 4 20 4c0 11-6 16-15 15zM5 19l8-8',
  user: 'M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7',
  check: 'M4 12.500l5.500 5.500L20 6.500',
  eye: 'M2.500 12s3.500-6.500 9.500-6.500s9.500 6.500 9.500 6.500s-3.500 6.500-9.500 6.500s-9.500-6.500-9.500-6.500M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  cross: 'M5 5l14 14M19 5L5 19',
}
// Used by the interface only.
export const UI = {
  spark: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 15l.8 2.200L22 18l-2.200.8L19 21l-.8-2.200L16 18l2.200-.8z',
  ...ICONS,
  home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  text: 'M5 7V4h14v3M12 4v16M9 20h6',
  shapes: 'M12 3l5 8H7zM3 14h7v7H3zM13.500 17.500a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0',
  upload: 'M12 16V4M7 9l5-5 5 5M4 15v5h16v-5',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M14.500 9h.01',
  folder: 'M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  layers: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
  palette: 'M12 3a9 9 0 1 0 0 18c2 0 1.500-2 1-3s0-2 2-2h3c2 0 3-1.500 3-4 0-5-4-9-9-9zM7.500 11h.01M11 7.500h.01M15.500 8.500h.01',
  crown: 'M4 18h16M4 15L3 6l5 4 4-6 4 6 5-4-1 9z',
  search: 'M4 10.500a6.500 6.500 0 1 0 13 0a6.500 6.500 0 1 0-13 0M15.500 15.500L21 21',
  font: 'M4 19L10 5h1l6 14M6 14h9M20 9v10',
  crop: 'M7 2v15h15M2 7h15v15',
  eraser: 'M4 15L14 5l6 6-9 9H8zM9 10l6 6M11 20h10',
  wand: 'M4 20L15 9M17 3l.8 2.200L20 6l-2.200.8L17 9l-.8-2.200L14 6l2.200-.8zM7 4v3M5.500 5.500h3M20 13v3M18.500 14.500h3',
  heal: 'M8 3h8v5h5v8h-5v5H8v-5H3V8h5zM12 9v6M9 12h6',
  highlighter: 'M9 13l8-9 4 4-9 8zM9 13l-3 4 1 2 5-3M3 21h9',
  mic: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3M8 21h8',
}
export const Ico = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={UI[name]} /></svg>
)
