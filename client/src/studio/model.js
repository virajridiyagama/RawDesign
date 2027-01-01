import { tr } from '../i18n.js'
import { collectText, mix } from '../canvas.js'
import { COLORS, LAYOUTS, PALETTES as SHOWN, draw } from '../templates.js'
import { uid } from '../../../shared/paper.js'
import { fitText } from './render.js'
import { GROUPS, build } from './gallery.js'
import * as photographic from './gallery3.js'

export { uid }

export const PRESETS = {
  cover: { name: 'A4 cover', w: 1240, h: 1754 },
  post: { name: tr('හතරැස් post'), w: 1080, h: 1080 },
  story: { name: 'Story / Status', w: 1080, h: 1920 },
  slides: { name: 'Presentation', w: 1920, h: 1080 },
  thumb: { name: 'YouTube thumbnail', w: 1280, h: 720 },
  banner: { name: 'Facebook cover', w: 1640, h: 924 },
  cert: { name: tr('සහතිකය'), w: 1754, h: 1240 },
  flyer: { name: tr('පත්‍රිකාව'), w: 1748, h: 2480 },
  card: { name: 'Business card', w: 1050, h: 600 },
  logo: { name: 'Logo', w: 1000, h: 1000 },
}

const base = (type, w, h, o) => ({ id: uid(), type, x: 0, y: 0, w, h, rot: 0, opacity: 100, ...o })
export const textEl = (o) => fitText(base('text', 600, 0, { text: tr('ඔබේ අකුරු'), family: 'noto', size: 48, bold: false, italic: false, underline: false, align: 'center', lh: 1.35, color: '#12152b', color2: '#ff6a4d', effect: 'none', ...o }))
export const shapeEl = (shape, w, h, o) => base('shape', w, h, { shape, fill: '#1433c4', stroke: '#12152b', sw: 0, ...o })
export const iconEl = (icon, s, o) => base('icon', s, s, { icon, fill: '#1433c4', ...o })
export const imageEl = (asset, w, h, o) => base('image', w, h, { asset, mask: 'rect', zoom: 1, fx: 50, fy: 50, bright: 100, contrast: 100, sat: 100, stroke: '#ffffff', sw: 0, ...o })

export const withBackground = (design, url) => { const id = uid(); return { ...design, assets: { ...design.assets, [id]: url }, pages: design.pages.map((p, i) => (i ? p : { ...p, bg: { type: 'image', asset: id } })) } }
export const blankPage = (color = '#ffffff') => ({ id: uid(), bg: { type: 'color', color }, els: [] })
export const blankDesign = (w, h) => ({ v: 1, w, h, pages: [blankPage()], assets: {} })

// ---- templates that began as the automatic layouts: artwork plus editable text ----
const TEXTS = [
  [tr('ගණිතය'), tr('ප්‍රශ්නෝත්තර සංග්‍රහය'), tr('11 ශ්‍රේණිය')], [tr('විද්‍යාව'), tr('ඒකක සටහන්'), tr('10 ශ්‍රේණිය')], ['සිංහල', tr('සාහිත්‍ය රසාස්වාදය'), tr('9 ශ්‍රේණිය')],
  [tr('ඉතිහාසය'), tr('පුනරීක්ෂණ සටහන්'), tr('8 ශ්‍රේණිය')], [tr('නව පන්ති ආරම්භය'), tr('ලියාපදිංචිය දැන් විවෘතයි'), tr('6 ශ්‍රේණිය')],
]
const sample = (i) => { const [title, subtitle, grade] = TEXTS[i % TEXTS.length]; return { title, subtitle, grade, name: tr('ගුරුවරයාගේ නම'), footer: tr('ඔබේ ආයතනය') } }

function artTexts(bg) {
  const ctx = document.createElement('canvas').getContext('2d')
  return collectText(() => draw(ctx, bg.kind, bg, null, bg.size))
}
export function artPage(kind, template, color, fields, size) {
  const bg = { type: 'art', kind, template, color, fields, size }
  const els = artTexts(bg).map((t, tpl) => textEl({
    tpl, text: t.value, x: t.align === 'center' ? t.x - t.maxWidth / 2 : t.x, y: t.y - (t.step - t.size) / 2,
    w: t.maxWidth, size: t.size, lh: t.step / t.size, family: t.family, bold: t.bold, align: t.align, color: t.color,
  }))
  return { id: uid(), bg, els }
}
// Recolours the artwork and any template text whose colour the user has not changed.
export function recolorArt(page, color) {
  const bg = { ...page.bg, color }
  const before = artTexts(page.bg)
  const after = artTexts(bg)
  return { ...page, bg, els: page.els.map((e) => (e.tpl !== undefined && before[e.tpl]?.color === e.color && after[e.tpl] ? { ...e, color: after[e.tpl].color } : e)) }
}

// ---- landscape templates, built only from ordinary elements ----
const kit = (w, h) => {
  const m = Math.min(w, h) / 100
  return {
    m,
    t: (text, x, y, tw, size, o) => textEl({ text, x: x * w, y: y * h, w: tw * w, size: Math.round(size * m), align: 'left', lh: o?.family ? 1.2 : 1.4, ...o }),
    s: (shape, x, y, sw, sh, fill, o) => shapeEl(shape, sw * w, sh * h, { x: x * w, y: y * h, fill, ...o }),
    q: (shape, cx, cy, size, fill, o) => shapeEl(shape, size * m, size * m, { x: cx * w - (size * m) / 2, y: cy * h - (size * m) / 2, fill, ...o }),
    i: (icon, cx, cy, size, fill, o) => iconEl(icon, size * m, { x: cx * w - (size * m) / 2, y: cy * h - (size * m) / 2, fill, ...o }),
  }
}
const G = { family: 'gemunu', bold: true }
const A = { family: 'abhaya', bold: true }
const WIDE = {
  lesson: [tr('පාඩම'), tr('පළමු පාඩම'), (k, [main, accent, paper]) => ({
    bg: paper, els: [k.s('rect', 0.62, 0, 0.38, 1, main), k.q('circle', 0.62, 0.5, 62, accent), k.i('book', 0.62, 0.5, 34, main),
      k.t(tr('10 ශ්‍රේණිය  |  විද්‍යාව'), 0.07, 0.17, 0.4, 4.4, { bold: true, color: main }), k.t(tr('ප්‍රභාසංස්ලේෂණය'), 0.07, 0.3, 0.41, 10, { ...G, color: main }),
      k.s('rect', 0.07, 0.5, 0.1, 0.012, accent), k.t(tr('පාඩම 03: ශාක ආහාර නිපදවන හැටි'), 0.07, 0.57, 0.36, 4.6, { color: '#33423d' })],
  })],
  chalk: [tr('ලෑල්ල'), tr('පන්ති කාමරය'), (k, [main, accent]) => ({
    bg: '#8a5a32', els: [k.s('rect', 0.018, 0.032, 0.964, 0.936, main), k.t(tr('අද පාඩම'), 0.1, 0.13, 0.8, 5, { bold: true, align: 'center', color: accent }),
      k.t(tr('භාග එකතු කිරීම'), 0.08, 0.27, 0.84, 17, { ...G, align: 'center', color: '#ffffff' }), k.s('dash', 0.3, 0.55, 0.4, 0.008, accent),
      k.t(tr('පොත් අරගෙන පටන් ගමු'), 0.15, 0.62, 0.7, 5.4, { align: 'center', color: '#ffffff' }), k.i('ruler', 0.12, 0.8, 17, '#ffffff', { opacity: 60 }), k.i('calc', 0.88, 0.8, 17, '#ffffff', { opacity: 60 }), k.i('pencil', 0.88, 0.2, 13, accent, { opacity: 80 })],
  })],
  live: [tr('සජීවී පන්තිය'), 'live online', (k, [main, accent]) => ({
    bg: main, els: [k.q('burst', 0.82, 0.42, 72, accent), k.t(tr('අද රෑ\n8.00ට'), 0.68, 0.23, 0.28, 13, { ...G, align: 'center', color: main }),
      k.s('pill', 0.06, 0.1, 0.2, 0.12, '#d7263d'), k.t('LIVE', 0.06, 0.112, 0.2, 7, { bold: true, align: 'center', color: '#ffffff' }),
      k.t(tr('සාමාන්‍ය පෙළ ගණිතය'), 0.06, 0.3, 0.56, 18, { ...G, color: '#ffffff' }), k.s('rect', 0, 0.83, 1, 0.17, accent), k.t(tr('පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡාව'), 0.06, 0.86, 0.88, 7, { bold: true, color: main })],
  })],
  question: [tr('ප්‍රශ්නය'), 'quiz', (k, [main, accent, paper]) => ({
    bg: paper, els: [k.s('rect', 0, 0, 1, 0.36, main), k.t(tr('ලෝකයේ විශාලතම සාගරය කුමක්ද?'), 0.07, 0.06, 0.86, 9.5, { ...G, align: 'center', color: '#ffffff' }),
      ...[tr('අත්ලාන්තික්'), tr('ඉන්දියානු'), tr('පැසිෆික්'), tr('ආක්ටික්')].flatMap((a, i) => { const x = i % 2 ? 0.52 : 0.06; const y = i > 1 ? 0.71 : 0.44; return [k.s('round', x, y, 0.42, 0.21, '#ffffff', { stroke: main, sw: k.m * 0.5 }), k.t(`${i + 1}`, x + 0.02, y + 0.05, 0.05, 8, { ...G, align: 'center', color: accent === '#7fd6ff' ? main : '#b45309' }), k.t(a, x + 0.09, y + 0.055, 0.31, 6, { bold: true, color: main })] })],
  })],
  timetable: [tr('කාලසටහන'), 'week plan', (k, [main, accent, paper]) => ({
    bg: main, els: [k.t(tr('සතියේ පන්ති'), 0.06, 0.08, 0.6, 13, { ...G, color: '#ffffff' }), k.i('calendar', 0.9, 0.17, 14, accent),
      ...[[tr('සඳුදා'), tr('6 ශ්‍රේණිය'), '4.00'], [tr('බදාදා'), tr('8 ශ්‍රේණිය'), '4.30'], [tr('සිකුරාදා'), tr('10 ශ්‍රේණිය'), '5.00'], [tr('සෙනසුරාදා'), tr('11 ශ්‍රේණිය'), '8.00']].flatMap(([d, g, t], i) => { const y = 0.33 + i * 0.155; return [k.s('round', 0.06, y, 0.88, 0.13, i % 2 ? mix(paper, accent, 0.25) : paper), k.t(d, 0.09, y + 0.032, 0.26, 5, { bold: true, color: main }), k.t(g, 0.38, y + 0.032, 0.3, 5, { color: main }), k.t(t, 0.74, y + 0.032, 0.17, 5, { bold: true, align: 'right', color: main })] })],
  })],
  glow: [tr('දිලිසෙන'), 'modern title', (k, [main, accent]) => ({
    bg: { type: 'grad', color: mix(main, '#000000', 0.35), color2: mix(main, accent, 0.45), dir: 'diag' }, els: [k.q('circle', 0.86, 0.2, 62, accent, { opacity: 90 }), k.q('circle', 0.72, 0.42, 44, '#ffffff', { opacity: 18 }), k.q('circle', 0.95, 0.66, 30, '#ffffff', { opacity: 14 }),
      k.t(tr('ඒකකය 01'), 0.07, 0.2, 0.4, 4.6, { bold: true, color: accent }), k.t(tr('චලිතය සහ බලය'), 0.07, 0.31, 0.62, 17, { family: 'yaldevi', bold: true, color: '#ffffff' }), k.t(tr('ගුරුවරයාගේ නම'), 0.07, 0.82, 0.6, 4.6, { color: '#ffffff' })],
  })],
  steps: [tr('පියවර තුන'), 'steps process', (k, [main, accent, paper]) => ({
    bg: paper, els: [k.t(tr('පාඩම් කරන හැටි'), 0.07, 0.09, 0.86, 11, { family: 'yaldevi', bold: true, color: main }),
      ...[['book', tr('කියවන්න')], ['pencil', tr('ලියන්න')], ['check', tr('පරීක්ෂා කරන්න')]].flatMap(([icon, label], i) => { const x = 0.07 + i * 0.3; return [k.s('round', x, 0.34, 0.26, 0.52, i === 1 ? accent : main), k.i(icon, x + 0.13, 0.52, 17, i === 1 ? main : accent), k.t(String(i + 1), x + 0.02, 0.36, 0.06, 6, { bold: true, color: i === 1 ? main : '#ffffff' }), k.t(label, x + 0.01, 0.71, 0.24, 5.4, { bold: true, align: 'center', color: i === 1 ? main : '#ffffff' })] })],
  })],
  gold: [tr('රන් මාතෘකාව'), 'gold elegant', (k, [main, accent]) => ({
    bg: { type: 'grad', color: main, color2: mix(main, '#000000', 0.5), dir: 'down' }, els: [k.s('rect', 0.03, 0.053, 0.94, 0.894, 'none', { stroke: accent, sw: k.m * 0.7 }), k.s('rect', 0.042, 0.075, 0.916, 0.85, 'none', { stroke: accent, sw: k.m * 0.25 }),
      k.i('cap', 0.5, 0.23, 15, accent), k.t(tr('වාර්ෂික ත්‍යාග ප්‍රදානෝත්සවය'), 0.1, 0.36, 0.8, 13, { ...A, align: 'center', color: accent }), k.s('rect', 0.42, 0.72, 0.16, 0.005, accent), k.t(tr('2027 ජනවාරි 15'), 0.2, 0.77, 0.6, 5, { align: 'center', color: '#ffffff' })],
  })],
  quote: [tr('වදනක්'), 'quote', (k, [main, accent, paper]) => ({
    bg: accent, els: [k.s('rect', 0.06, 0.1, 0.88, 0.8, paper), k.q('quarter', 0.06, 0.9, 0.01, main), k.t('“', 0.1, 0.1, 0.2, 40, { ...A, color: accent, lh: 1 }),
      k.t(tr('ඉගෙනීම කියන්නේ කවදාවත් ඉවර නොවෙන ගමනක්.'), 0.14, 0.34, 0.72, 10.5, { ...A, align: 'center', color: main, lh: 1.35 }), k.s('rect', 0.45, 0.73, 0.1, 0.012, main), k.t(tr('ගුරුවරයාගේ නම'), 0.2, 0.77, 0.6, 4.4, { align: 'center', color: '#33423d' })],
  })],
}
const cert = (title, line, plain) => (k, [main, accent, paper]) => ({
  bg: plain ? '#ffffff' : main, els: [
    ...(plain ? [k.s('rect', 0, 0, 0.17, 1, main), k.s('rect', 0.17, 0, 0.012, 1, accent), k.q('burst', 0.176, 0.5, 34, accent), k.i('trophy', 0.176, 0.5, 18, main)]
      : [k.s('rect', 0.03, 0.043, 0.94, 0.914, paper), k.s('rect', 0.045, 0.064, 0.91, 0.872, 'none', { stroke: accent, sw: k.m * 0.6 }), k.q('burst', 0.5, 0.83, 15, accent), k.i('cap', 0.5, 0.83, 8.5, main)]),
    ...((x, w) => [k.t(title, x, 0.12, w, 13, { ...(plain ? G : A), align: 'center', color: main }), k.t(tr('මෙම සහතිකය පිරිනමනු ලබන්නේ'), x, 0.33, w, 3.8, { align: 'center', color: '#33423d' }),
      k.t(tr('සිසුවාගේ නම'), x, 0.41, w, 10, { ...A, align: 'center', color: main }), k.s('line', x + w * 0.15, 0.545, w * 0.7, 0.003, accent), k.t(line, x + w * 0.08, 0.58, w * 0.84, 3.8, { align: 'center', color: '#33423d' }),
      ...[[tr('දිනය'), 0.04], [tr('ගුරුවරයා'), 0.7]].flatMap(([n, dx]) => [k.s('dots', x + dx * w, 0.84, 0.26 * w, 0.004, main), k.t(n, x + dx * w, 0.86, 0.26 * w, 3.2, { align: 'center', color: '#33423d' })])])(plain ? 0.3 : 0.09, plain ? 0.65 : 0.82),
  ],
})
const CERTS = {
  classic: [tr('සම්භාව්‍ය සහතිකය'), 'award', cert(tr('දක්ෂතා සහතිකය'), tr('වාර අවසාන පරීක්ෂණයේදී දැක්වූ විශිෂ්ට දක්ෂතාව වෙනුවෙනි.'), false)],
  modern: [tr('නවීන සහතිකය'), 'award', cert(tr('සහභාගීත්ව සහතිකය'), tr('වැඩසටහන සාර්ථකව සම්පූර්ණ කිරීම වෙනුවෙනි.'), true)],
}

const PALETTES = Object.keys(SHOWN)
const plainMake = (preset, build) => (color) => {
  const { w, h } = PRESETS[preset]
  const { bg, els } = build(kit(w, h), COLORS[color])
  return { v: 1, w, h, assets: {}, pages: [{ id: uid(), bg: typeof bg === 'string' ? { type: 'color', color: bg } : bg, els }] }
}
const TOPIC_OF = { cover: 'subject', post: 'class', story: 'class', slides: 'subject', thumb: 'subject', banner: 'class', cert: 'award' }
const parts = { text: textEl, shape: shapeEl, icon: iconEl, image: imageEl }
// Photo designs first, then the rest, taking one kind at a time so the wall looks varied.
const fresh = Object.entries(GROUPS).map(([preset, set]) => Object.entries(set).map(([key, [name, topic, color, words, fn]]) => ({
  id: `g-${preset}-${key}`, preset, name, topic, color, words, any: true, make: (c) => build(fn, c, PRESETS[preset].w, PRESETS[preset].h, parts, uid),
})))
const hasPhoto = (t) => { const [, preset, key] = t.id.split('-'); return Boolean(photographic[preset]?.[key]) }
const mix1 = (lists) => Array.from({ length: Math.max(...lists.map((l) => l.length)) }, (_, i) => lists.map((l) => l[i])).flat().filter(Boolean)
const mixed = [hasPhoto, (t) => !hasPhoto(t)].flatMap((want) => mix1(fresh.map((l) => l.filter(want))))
const older = [
  ...['cover', 'post', 'story'].flatMap((preset, p) => Object.entries(LAYOUTS).map(([key, [name]], i) => ({
    id: `${preset}-${key}`, preset, name, color: PALETTES[(i * 3 + p) % PALETTES.length], words: TEXTS[(i + p) % TEXTS.length].join(' '),
    make: (color) => { const { w, h } = PRESETS[preset]; return { v: 1, w, h, assets: {}, pages: [artPage(preset === 'post' ? 'post' : 'cover', key, color, sample(i + p), [w, h])] } },
  }))),
  ...['slides', 'thumb', 'banner'].flatMap((preset, p) => Object.entries(WIDE).map(([key, [name, words, build]], i) => ({
    id: `${preset}-${key}`, preset, name, words, color: PALETTES[(i * 3 + p * 2 + 1) % PALETTES.length], make: plainMake(preset, build),
  }))),
  ...Object.entries(CERTS).map(([key, [name, words, build]], i) => ({ id: `cert-${key}`, preset: 'cert', name, words, color: ['wine', 'cobalt'][i], make: plainMake('cert', build) })),
].map((t) => ({ ...t, topic: TOPIC_OF[t.preset] }))
export const LIBRARY = [...mixed, ...older]

// Scales every page to a new size, keeping the content centred.
export function resizeDesign(d, w, h) {
  const s = Math.min(w / d.w, h / d.h)
  const dx = (w - d.w * s) / 2
  const dy = (h - d.h * s) / 2
  return { ...d, w, h, pages: d.pages.map((p) => ({ ...p, els: p.els.map((e) => fitText({ ...e, x: e.x * s + dx, y: e.y * s + dy, w: e.w * s, h: e.h * s, ...(e.size && { size: e.size * s }), ...(e.sw && { sw: e.sw * s }) })) })) }
}

// Turns a design made in the older form-based designer into a free one.
export function fromOldDesign(kind, data) {
  const { w, h } = PRESETS[kind]
  const d = { v: 1, w, h, assets: {}, pages: [artPage(kind, data.template, data.color, data.fields, [w, h])] }
  if (data.photo) {
    d.assets.photo = data.photo
    const s = w * 0.36
    d.pages[0].els.push(imageEl('photo', s, s, { x: (w - s) / 2, y: h * 0.57 - s / 2, mask: 'circle', sw: s * 0.03 }))
  }
  return d
}

// Drops pictures that no page uses any more.
export function pruned(d) {
  const used = new Set(d.pages.flatMap((p) => [p.bg.asset, ...p.els.map((e) => e.asset)]))
  return { ...d, assets: Object.fromEntries(Object.entries(d.assets).filter(([id]) => used.has(id))) }
}
