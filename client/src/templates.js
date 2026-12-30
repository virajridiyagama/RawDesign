import { tr } from './i18n.js'
import { disc, photoCircle, rect, text } from './canvas.js'
import { LAYOUTS as FIRST } from './layouts.js'
import { LAYOUTS2 } from './layouts2.js'

export const LAYOUTS = { ...LAYOUTS2, ...FIRST }

// Covers are A4, social posts are square.
export const SIZES = { cover: [1240, 1754], post: [1080, 1080] }

// Palettes offered to the user: [main, accent, paper].
export const PALETTES = {
  midnight: ['#10183f', '#ff7a5c', '#f3f5ff'],
  cobalt: ['#1433c4', '#ffd84d', '#eef2ff'],
  jade: ['#053b3a', '#e6c98a', '#f1f7f4'],
  wine: ['#4a0f2e', '#f5bda5', '#fdf3f1'],
  violet: ['#3a22a8', '#8df0d0', '#f3f2ff'],
  graphite: ['#1c1d22', '#dcb86f', '#f5f5f3'],
  ocean: ['#06384f', '#5fe0d0', '#eefaf9'],
  plum: ['#2d1457', '#ffb38a', '#f8f3ff'],
  forest: ['#16382b', '#bce870', '#f2f8ee'],
  rose: ['#8f1d4f', '#ffd0c2', '#fff3f3'],
  rust: ['#7a2412', '#ffc27a', '#fff5ec'],
  slate: ['#2b3a4f', '#ffb56b', '#f3f6f9'],
}
// Brighter sets used by the newer gallery designs.
export const FRESH = {
  candy: ['#d81f63', '#ffd93d', '#fff2f7'], lime: ['#1b1f17', '#c9f73a', '#f5f8ec'], sky2: ['#1d4fd8', '#ffb3d9', '#f0f5ff'], tangerine: ['#d9430d', '#ffd9a8', '#fff7ef'],
  lilac: ['#5a3fd6', '#ffc9ec', '#f6f2ff'], cocoa: ['#3b2a20', '#f3b64c', '#fbf4e6'], mint: ['#0b6b54', '#ffdc6b', '#eefaf4'], noir: ['#111116', '#ff5a45', '#f5f1ec'],
}
export const COLORS = {
  ...PALETTES, ...FRESH,
  // Kept so designs saved with the earlier palettes still look the same.
  blue: ['#12355b', '#f2a900', '#f5f8fc'],
  green: ['#14532d', '#eab308', '#f4faf5'],
  maroon: ['#6b1230', '#f59e0b', '#fdf5f6'],
  purple: ['#3b2a73', '#22c1c3', '#f7f5fd'],
  black: ['#111111', '#d4a017', '#ffffff'],
  teal: ['#0b4f54', '#ffb84d', '#f1f9f8'],
  red: ['#9b1c1c', '#ffd166', '#fff7f3'],
  brown: ['#4a2c1a', '#e8a33d', '#fbf6ef'],
  pink: ['#8a1c5b', '#ffc2d9', '#fff5fa'],
  sky: ['#0a4c86', '#7fd6ff', '#f2f9ff'],
}

export const FIELDS = {
  cover: [['title', tr('ප්‍රධාන මාතෘකාව')], ['subtitle', tr('උප මාතෘකාව')], ['grade', tr('ශ්‍රේණිය')], ['name', tr('ගුරුවරයාගේ නම')], ['footer', tr('පාසල / ආයතනය')]],
  post: [['title', tr('ප්‍රධාන මාතෘකාව')], ['subtitle', tr('විස්තරය')], ['grade', tr('ශ්‍රේණිය / පන්තිය')], ['name', tr('ගුරුවරයාගේ නම')], ['footer', tr('දුරකථන / ස්ථානය')]],
}

export const TEMPLATES = {
  ...Object.fromEntries(Object.entries(LAYOUTS).map(([k, [name]]) => [k, name])),
  band: tr('තීරු'), frame: tr('රාමුව'), circle: tr('වෘත්ත'), split: tr('දෙකොටස'), corner: tr('කොන්'),
}

export function draw(ctx, kind, { template, color, fields: f }, img, [W, H] = SIZES[kind]) {
  const [main, accent, paper] = COLORS[color] || COLORS.blue
  const cover = kind === 'cover'
  if (LAYOUTS[template]) return LAYOUTS[template][1]({ ctx, W, H, u: W / 100, main, accent, paper, f, img, cover })
  const big = cover ? 120 : 80
  const mid = cover ? 56 : 40
  const small = cover ? 44 : 38
  const pad = W * 0.09
  const inner = W - pad * 2
  const r = W * (cover ? 0.17 : 0.14)
  rect(ctx, paper, 0, 0, W, H)

  let ink = main // title colour
  let body = '#222222'
  let footInk = main
  let top = H * 0.1

  if (template === 'band') {
    rect(ctx, main, 0, 0, W, H * 0.42)
    rect(ctx, accent, 0, H * 0.42, W, H * 0.015)
    rect(ctx, main, 0, H * 0.88, W, H * 0.12)
    ink = '#ffffff'
    footInk = '#ffffff'
  } else if (template === 'frame') {
    ctx.strokeStyle = main; ctx.lineWidth = 22; ctx.strokeRect(36, 36, W - 72, H - 72)
    ctx.strokeStyle = accent; ctx.lineWidth = 7; ctx.strokeRect(70, 70, W - 140, H - 140)
  } else if (template === 'circle') {
    disc(ctx, main, W / 2, -H * 0.24, H * 0.7)
    disc(ctx, accent, W * 0.02, H * 0.97, W * 0.18)
    disc(ctx, main, W * 0.98, H * 0.99, W * 0.14)
    ink = '#ffffff'
    body = '#222222'
  } else if (template === 'split') {
    rect(ctx, main, 0, 0, W, H)
    rect(ctx, paper, 0, H * 0.46, W, H * 0.4)
    rect(ctx, accent, pad, H * 0.455, inner, H * 0.01)
    ink = '#ffffff'
    footInk = '#ffffff'
  } else {
    ctx.fillStyle = main
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.55, 0); ctx.lineTo(0, H * (cover ? 0.2 : 0.14)); ctx.fill()
    ctx.beginPath(); ctx.moveTo(W, H); ctx.lineTo(W * 0.45, H); ctx.lineTo(W, H * 0.8); ctx.fill()
    rect(ctx, accent, W - pad * 2, 0, pad, H * 0.09)
    top = H * (cover ? 0.19 : 0.14)
    footInk = '#222222'
  }

  let y = top
  y += text(ctx, f.title, W / 2, y, inner, big, { color: ink, maxLines: 2 }) + 16
  text(ctx, f.subtitle, W / 2, y, inner, mid, { bold: false, color: ink, maxLines: cover ? 2 : 1 })

  photoCircle(ctx, img, W / 2, H * 0.59, r, accent)

  const gradeY = img ? H * 0.59 + r + H * 0.02 : H * 0.57
  const onBody = template === 'split' && gradeY > H * 0.84 ? '#ffffff' : body
  let gy = gradeY
  gy += text(ctx, f.grade, W / 2, gy, inner * 0.8, mid, { color: onBody === '#ffffff' ? onBody : main, maxLines: 1 }) + 8
  text(ctx, f.name, W / 2, gy, inner * 0.8, small, { color: onBody, maxLines: 1 })
  text(ctx, f.footer, template === 'corner' ? W * 0.4 : W / 2, H * (template === 'frame' ? 0.875 : 0.905), template === 'corner' ? inner * 0.45 : inner * 0.85, small, { color: footInk, maxLines: 1 })
}
