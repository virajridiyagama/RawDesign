import { mix } from '../canvas.js'
import { CALENDAR, monthColumns, yearOf } from '../../../shared/diary.js'
import { SAMPLES } from './people.js'
import { build } from './gallery.js'
import { iconEl, imageEl, shapeEl, textEl, uid } from './model.js'

// Diaries: covers and inside pages, all our own and built from ordinary elements, so everything can
// be changed in the design editor. Positions are in hundredths of the page's width, both ways.
export const DIARY_SIZES = { A5: [874, 1240], B5: [1039, 1476], A4: [1240, 1754] } // 1240 px is 210 mm
const parts = { text: textEl, shape: shapeEl, icon: iconEl, image: imageEl }
const W = '#ffffff'; const INK = '#23272f'; const SOFT = '#6a7280'
const dark = (c, t = 0.4) => mix(c, '#000000', t)
const tone = (c, t = 0.5) => mix(c, W, t)
const G = { f: 'gemunu', b: 1 }; const Y = { f: 'yaldevi', b: 1 }; const A = { f: 'abhaya', b: 1 }; const ST = { f: 'stick', b: 1 }; const B = { b: 1 }
const mid = { al: 'center' }

// ---------------- covers: (tools, [main, accent, paper], x) ----------------
// x.photo(x, y, w, h, mask, more) puts the owner's picture.
const covers = {
  royal: [['රාජකීය', 'Royal'], (k, [m, a, p], x) => ({ bg: { type: 'grad', color: m, color2: dark(m), dir: 'down' }, els: [
    k.S('rect', 4, 4, 92, k.H - 8, 'none', { stroke: a, sw: 0.7 }), k.S('rect', 6, 6, 88, k.H - 12, 'none', { stroke: a, sw: 0.25 }),
    ...[[6, 6], [94, 6], [6, k.H - 6], [94, k.H - 6]].map(([X, Yy]) => k.C('diamond', X, Yy, 5, a)),
    k.T(x.title, 12, 13, 76, 10.5, { ...A, ...mid, c: a, lines: 2 }), k.S('arch', 23, 39, 54, 64, 'none', { stroke: a, sw: 0.6 }), x.photo(25.5, 41.5, 49, 61.5, 'arch'),
    k.S('rect', 30, 109, 40, 0.3, a), k.C('spark', 50, 109.1, 5, a), k.T(x.name, 12, 113, 76, 7, { ...A, ...mid, c: p, lines: 1 }), k.T(x.year, 30, 124, 40, 6, { f: 'dmserif', ...mid, c: a, lines: 1 }),
  ] })],
  pop: [['Comic', 'Comic'], (k, [m, a, p], x) => ({ bg: a, els: [
    k.C('rays', 50, 72, 210, W, { opacity: 38 }), k.S('dotgrid', 0, k.H - 42, 100, 42, m, { opacity: 16 }), k.C('scallop', 50, 73, 84, m), k.C('circle', 50, 73, 72, W), x.photo(17, 40, 66, 66, 'circle'),
    k.S('slant', 6, 9, 88, 20, m, { rot: -3 }), k.T(x.title, 13, 12.5, 74, 11, { ...G, ...mid, c: W, lines: 1, rot: -3 }), k.C('burst', 81, 107, 27, W, { stroke: m, sw: 0.8 }), k.T(x.year, 68, 102.4, 26, 8, { ...ST, ...mid, c: m, lines: 1, rot: -8 }),
    k.S('pill', 10, 118, 80, 13, W, { stroke: m, sw: 0.8 }), k.T(x.name, 14, 120.4, 72, 7, { ...Y, ...mid, c: m, lines: 1 }),
  ] })],
  calm: [['සන්සුන්', 'Calm'], (k, [m, a, p], x) => ({ bg: p, els: [
    k.C('blob2', 88, 12, 62, tone(a, 0.45)), k.C('blob', 6, k.H - 6, 66, tone(m, 0.78)), k.C('blob', 51, 62, 74, tone(a, 0.2), { rot: 14 }), x.photo(17, 28, 66, 66, 'blob'),
    k.C('leaf', 17, 92, 15, tone(m, 0.25), { rot: 70 }), k.C('leaf', 27, 97, 11, tone(m, 0.5), { rot: 100 }), k.C('leaf', 84, 32, 11, tone(m, 0.35), { rot: -20 }),
    k.T(x.year, 10, 9, 40, 6, { ...B, c: m, lines: 1 }), k.T(x.title, 10, 103, 80, 11, { ...Y, ...mid, c: m, lines: 2 }), k.T(x.name, 15, 129, 70, 5, { ...mid, c: dark(m, 0.1), lines: 1 }),
  ] })],
  mag: [['සඟරාව', 'Magazine'], (k, [m, a, p], x) => ({ bg: m, els: [
    x.photo(0, 0, 100, 104, 'rect'), k.S('wave', 0, 84, 100, 22, a), k.S('wave', 0, 88, 100, 22, m), k.S('rect', 0, 104, 100, k.H - 104, m),
    k.S('pill', 7, 8, 25, 9.5, a), k.T(x.year, 7, 9.1, 25, 5.4, { ...ST, ...mid, c: m, lines: 1 }), k.T(x.title, 8, 104, 84, 12, { ...G, c: W, lines: 2 }), k.T(x.name, 8, 130, 84, 4.8, { ...B, c: a, lines: 1 }),
  ] })],
  scrap: [['Scrapbook', 'Scrapbook'], (k, [m, a, p], x) => ({ bg: tone(a, 0.72), els: [
    k.S('dotgrid', 0, 0, 100, 100, m, { opacity: 14 }), k.S('torn', -4, k.H - 40, 108, 50, W), k.S('rect', 17, 34, 66, 76, W, { rot: -4, sh: 'soft', shSize: 40, shDist: 30 }), x.photo(21, 38, 58, 58, 'rect', { rot: -4 }),
    k.S('tape', 37, 29, 26, 8, m, { opacity: 55, rot: -9 }), k.C('heart', 85, 100, 13, m, { rot: 14 }), k.C('star', 15, 104, 14, a, { stroke: m, sw: 0.5, rot: -12 }), k.C('flower', 87, 27, 14, tone(m, 0.35)),
    k.T(x.title, 8, 10, 84, 11.5, { ...Y, ...mid, c: m, lines: 1 }), k.T(x.name, 24, 99, 50, 5.4, { ...B, ...mid, c: INK, lines: 1, rot: -4 }), k.T(x.year, 30, 119, 40, 12, { ...ST, ...mid, c: m, lines: 1 }),
  ] })],
  school: [['පොත් කවරය', 'Exercise book'], (k, [m, a, p], x) => ({ bg: W, els: [
    k.S('grid', 0, 0, 100, k.H, m, { opacity: 16 }), k.S('rect', 0, 0, 13, k.H, m), k.S('rect', 13, 0, 1.6, k.H, a), k.S('round', 22, 12, 70, 25, m), k.T(x.title, 25, 16, 64, 10, { ...G, ...mid, c: W, lines: 1 }), k.C('circle', 57, 68, 58, a), x.photo(31, 42, 52, 52, 'circle'),
    k.S('round', 22, 102, 70, 29, p, { stroke: m, sw: 0.5 }), k.T(x.name, 26, 105.5, 62, 6.2, { ...B, c: m, lines: 1 }), k.S('line', 26, 114.6, 62, 0.3, tone(m, 0.4)), k.T(x.line, 26, 117, 62, 4.6, { c: INK, lines: 1 }), k.S('line', 26, 124.5, 62, 0.3, tone(m, 0.4)),
    k.C('burst', 85, 43, 19, m), k.T(x.year, 76, 40.2, 18, 5.4, { ...ST, ...mid, c: a, lines: 1 }), ...['book', 'pencil', 'calc', 'globe', 'bulb', 'ruler'].map((i, n) => k.I(i, 6.5, 15 + n * 22, 8, a)),
  ] })],
  number: [['ලොකු ඉලක්කම්', 'Big numbers'], (k, [m, a, p], x) => ({ bg: a, els: [
    k.T(x.year.slice(0, 2), 4, 2, 92, 72, { ...ST, c: m, lh: 1, lines: 1 }), k.T(x.year.slice(2), 4, 66, 92, 72, { ...ST, al: 'right', c: m, lh: 1, lines: 1 }), k.C('circle', 50, 71, 53, a), x.photo(26, 47, 48, 48, 'circle'),
    k.S('rect', 0, k.H - 17, 100, 17, m), k.T(x.title, 6, k.H - 13.4, 52, 6, { ...Y, c: W, lines: 1 }), k.T(x.name, 58, k.H - 12.4, 36, 4.6, { al: 'right', c: a, lines: 1 }),
  ] })],
  night: [['තරු රෑ', 'Starry night'], (k, [m, a, p], x) => ({ bg: { type: 'grad', color: dark(m, 0.55), color2: tone(m, 0.18), dir: 'down' }, els: [
    ...[[12, 14, 4], [30, 28, 2.4], [84, 18, 5], [70, 34, 2.6], [10, 52, 3], [91, 58, 3.4], [16, 86, 2.4], [87, 90, 2.6], [50, 9, 2.4]].map(([X, Yy, s]) => k.C('spark', X, Yy, s, a)),
    k.C('circle', 50, 64, 64, a, { opacity: 24 }), k.C('circle', 50, 64, 58, a), x.photo(24, 38, 52, 52, 'circle'), k.S('hill', -10, 104, 80, 50, dark(m, 0.35)), k.S('hill', 30, 108, 90, 48, dark(m, 0.55)),
    k.T(x.title, 10, 15, 80, 10, { ...Y, ...mid, c: W, lines: 1 }), k.T(x.name, 10, 117, 80, 6.6, { ...B, ...mid, c: W, lines: 1 }), k.T(x.year, 30, 127, 40, 6, { ...ST, ...mid, c: a, lines: 1 }),
  ] })],
  heart: [['ආදරණීය', 'Lovely'], (k, [m, a, p], x) => ({ bg: tone(a, 0.35), els: [
    k.S('scallop', -22, -22, 60, 60, W, { opacity: 55 }), k.S('scallop', 66, 98, 60, 60, W, { opacity: 55 }), k.C('heart', 50, 69, 82, W), k.C('heart', 50, 69, 76, m), x.photo(16, 35, 68, 67, 'heart'),
    k.T(x.title, 9, 10, 82, 11, { ...Y, ...mid, c: m, lines: 2 }), k.S('banner', 14, 111, 72, 13, m), k.T(x.name, 24, 113.6, 52, 6.4, { ...B, ...mid, c: W, lines: 1 }), k.T(x.year, 30, 127, 40, 7, { ...ST, ...mid, c: m, lines: 1 }),
  ] })],
  plain: [['Photo නැතුව', 'No photo'], (k, [m, a, p], x) => ({ bg: m, els: [
    k.C('quarter', 23, k.H - 23, 46, dark(m, 0.25)), k.C('circle', 92, 14, 58, a), k.C('ring', 92, 14, 82, a, { opacity: 30 }), k.S('rect', 9, 47, 13, 1.4, a), k.T(x.title, 9, 52, 80, 15, { ...G, c: W, lines: 3 }), k.T(x.year, 9, 102, 50, 13, { ...ST, c: a, lines: 1 }),
    k.S('rect', 9, 121, 82, 0.25, tone(m, 0.4)), k.T(x.name, 9, 124, 82, 5.6, { ...B, c: W, lines: 1 }), k.T(x.line, 9, 132, 82, 3.8, { c: tone(m, 0.7), lines: 1 }),
  ], noPhoto: true })],
}
export const COVERS = Object.fromEntries(Object.entries(covers).map(([key, [[si, en]]]) => [key, { si, en, photo: key !== 'plain' }]))

const backCover = (k, [m, a], x) => ({ bg: m, els: [
  k.C('circle', 50, 62, 30, a), k.I('book', 50, 62, 17, m), k.T(x.motto, 14, 84, 72, 6, { ...A, ...mid, c: W, lines: 3 }), k.T(x.year, 30, k.H - 18, 40, 6, { ...ST, ...mid, c: a, lines: 1 }),
] })

// ---------------- inside pages ----------------
// Paper stays white so a home printer does not use much ink.
const L = 9; const R = 92; const FULL = R - L
const title = (k, [m, a], text, extra) => [k.S('rect', 0, 0, 100, 2.2, m), k.S('rect', L, 17.6, 14, 0.9, a), k.T(text, L, 6.4, extra ? 56 : FULL, 7.4, { ...Y, c: m, lines: 1 }), ...(extra ? [k.T(extra, 64, 8.6, 28, 4.4, { ...B, al: 'right', c: SOFT, lines: 1 })] : [])]
const rules = (k, x, y, w, h, gap, c) => Array.from({ length: Math.max(0, Math.floor(h / gap + 0.001)) }, (_, i) => k.S('line', x, y + (i + 1) * gap, w, 0.22, c))
const box = (k, [m, , p], x, y, w, h, name, fill = p) => [k.S('rect', x, y, w, h, fill), k.S('rect', x, y, w, 0.7, m), k.T(name, x + 2.4, y + 2.2, w - 4.8, 3.7, { ...B, c: m, lines: 1 })]
const ticks = (k, m, x, y, w, n, gap) => Array.from({ length: n }, (_, i) => [k.S('round', x, y + i * gap, 3.2, 3.2, W, { stroke: m, sw: 0.3 }), k.S('line', x + 5, y + i * gap + 3.4, w - 5, 0.22, tone(m, 0.55))]).flat()
const table = (k, m, x, y, widths, rows, gap) => { const w = widths.reduce((s, v) => s + v, 0); let at = x; const c = tone(m, 0.5)
  return [...Array.from({ length: rows + 1 }, (_, i) => k.S('line', x, y + i * gap, w, 0.22, c)), ...[0, ...widths].map((v) => { at += v; return k.S('rect', at - 0.11, y, 0.22, rows * gap, c) })] }
const heads = (k, m, x, y, widths, names, h = 7, size = 3.3) => { let at = x; return [k.S('rect', x, y, widths.reduce((s, v) => s + v, 0), h, m), ...names.map((n, i) => { const t = k.T(n, at + 0.5, y + (h - size * 1.42) / 2, widths[i] - 1, size, { ...B, ...mid, c: W, lines: 1 }); at += widths[i]; return t })] }

const inside = {
  owner: [['අයිතිකරුගේ විස්තර', 'Owner details'], 'user', (k, c, x) => { const [m, a, p] = c
    return { els: [...title(k, c, x.t('මේ පොත අයිති', 'This book belongs to')), x.photo(L, 25, 34, 34, 'round'), k.T(x.name, 48, 30, 44, 7, { ...Y, c: m, lines: 2 }), k.T(x.line, 48, 47, 44, 4, { c: SOFT, lines: 2 }),
      ...[x.t('දුරකථනය', 'Phone'), 'Email', x.t('ලිපිනය', 'Address'), x.t('උපන් දිනය', 'Birthday'), x.t('ලේ වර්ගය', 'Blood group'), x.t('හදිසියකදී අමතන්න', 'In an emergency call')].flatMap((n, i) => [k.T(n, L, 68 + i * 10.4, 36, 3.8, { ...B, c: m, lines: 1 }), k.S('line', 46, 73 + i * 10.4, 46, 0.25, tone(m, 0.4))]),
      k.T(x.t('හම්බ වුණොත් කරුණාකර ආපහු දෙන්න. ස්තූතියි!', 'If found, please return it. Thank you!'), L, 133, FULL, 3.7, { ...mid, c: SOFT, lines: 1 })] } }],
  year: [['වසරේ දින දර්ශනය', 'Year calendar'], 'calendar', (k, c, x) => { const [m, a] = c
    return { els: [...title(k, c, x.year), ...x.cal.months.flatMap((name, i) => { const X = L + (i % 3) * 28.6; const Yy = 24 + Math.floor(i / 3) * 28.6
      return [k.T(name, X, Yy, 25.6, 3.6, { ...B, c: m, lines: 1 }), k.S('rect', X, Yy + 5.6, 25.6, 0.3, a), ...monthColumns(Number(x.year), i).map((col, d) => k.T([x.cal.short[d], ...col].join('\n'), X + d * 3.7, Yy + 6.6, 3.5, 2, { ...mid, c: d > 4 ? '#c2413b' : INK, lh: 1.42 }))] })] } }],
  vision: [['Vision board', 'Vision board'], 'eye', (k, c, x) => { const [m, a, p] = c
    return { bg: p, els: [k.T(x.t('මගේ සිහින පුවරුව', 'My vision board'), L, 6, FULL, 8, { ...Y, ...mid, c: m, lines: 1 }), ...[[9, 20, 40, 44, 'round', 'desk'], [52, 20, 40, 27, 'round'], [52, 50, 18.5, 27, 'round'], [73.5, 50, 18.5, 27, 'round'], [9, 67, 40, 30, 'round'], [52, 80, 40, 40, 'round']].map(([X, Yy, w, h, mask]) => k.P(null, X, Yy, w, h, { mask })),
      k.S('round', 9, 100, 40, 20, m), k.T(x.t('මට ඒක කරන්න පුළුවන්!', 'I can do this!'), 11, 103.5, 36, 5.6, { ...Y, ...mid, c: W, lines: 2 }), k.C('star', 50, 65.5, 11, a, { rot: 12 }), k.C('heart', 90, 121, 9, a, { rot: 10 }),
      k.T(x.t('මේ අවුරුද්දේ මගේ වචනය', 'My word for this year'), L, 126, 40, 3.8, { ...B, c: m, lines: 1 }), k.S('line', 50, 131, 42, 0.3, m)] } }],
  goals: [['අවුරුද්දේ අරමුණු', 'Goals of the year'], 'trophy', (k, c, x) => { const [m, a, p] = c
    return { els: [...title(k, c, x.t('අවුරුද්දේ අරමුණු', 'Goals of the year'), x.year), ...[['book', 'අධ්‍යාපනය', 'Study'], ['heart', 'සෞඛ්‍යය', 'Health'], ['user', 'පවුල', 'Family'], ['calc', 'මුදල්', 'Money'], ['trophy', 'දක්ෂතා', 'Skills'], ['spark', 'මම වෙනුවෙන්', 'For myself']].flatMap(([icon, si, en], i) => { const X = i % 2 ? 51.5 : L; const Yy = 24 + Math.floor(i / 2) * 37.5
      return [k.S('rect', X, Yy, 40.5, 34, p), k.S('rect', X, Yy, 40.5, 0.7, m), ['heart', 'spark'].includes(icon) ? k.C(icon, X + 5, Yy + 5.8, 5, m) : k.I(icon, X + 5, Yy + 5.8, 6, m), k.T(x.t(si, en), X + 10, Yy + 3, 28, 4, { ...B, c: m, lines: 1 }), ...ticks(k, m, X + 2.6, Yy + 12, 35, 4, 5.4)] })] } }],
  target: [['ඉලක්ක සහ ප්‍රගතිය', 'Targets and progress'], 'check', (k, c, x) => { const [m, a, p] = c
    return { els: [...title(k, c, x.t('මගේ ඉලක්ක', 'My targets')), ...Array.from({ length: 5 }, (_, i) => { const Yy = 23 + i * 22.8
      return [k.S('rect', L, Yy, FULL, 20.6, p), k.C('circle', L + 7, Yy + 7, 9, m), k.T(String(i + 1), L + 2.5, Yy + 3.6, 9, 5.8, { ...ST, ...mid, c: a, lines: 1 }), k.T(x.t('ඉලක්කය', 'Target'), L + 14, Yy + 2, 18, 3.2, { ...B, c: m, lines: 1 }), k.S('line', L + 14, Yy + 10.4, 40, 0.25, tone(m, 0.4)),
        k.T(x.t('අවසන් දිනය', 'Finish by'), L + 58, Yy + 2, 23, 3.2, { ...B, c: m, lines: 1 }), k.S('line', L + 58, Yy + 10.4, 22, 0.25, tone(m, 0.4)), ...Array.from({ length: 10 }, (_, n) => k.S('rect', L + 14 + n * 6.7, Yy + 13.6, 5.9, 4, W, { stroke: m, sw: 0.25 }))] }).flat(),
      k.T(x.t('10%ක් ඉවර වෙන හැම වෙලාවකම කොටුවක් පාට කරන්න.', 'Colour one box for every 10% you finish.'), L, 137, 70, 2.9, { c: SOFT, lines: 1 })] } }],
  month: [['මාසික සැලැස්ම', 'Monthly planner'], 'calendar', (k, c, x) => { const [m, a, p] = c; const w = FULL / 7
    return { repeat: yearOf('month', Number(x.year), x.lang), els: [...title(k, c, '{month}', '{year}'), ...heads(k, m, L, 22, Array(7).fill(w), x.cal.brief, 6, 3.4), k.S('rect', L + w * 5, 28, w * 2, 72, p), ...table(k, m, L, 28, Array(7).fill(w), 6, 12),
      ...Array.from({ length: 7 }, (_, d) => k.T(`{c${d}}`, L + d * w + 1, 25, w - 2, 3.4, { ...B, c: d > 4 ? '#c2413b' : m, lh: 12 / 3.4, f: 'noto' })), ...box(k, c, L, 104, 40.5, 32, x.t('මේ මාසේ අරමුණු', 'Goals this month')), ...ticks(k, m, L + 2.6, 113, 35, 4, 5.4), ...box(k, c, 51.5, 104, 40.5, 32, x.t('මතක තියාගන්න', 'Remember')), ...rules(k, 54, 109, 35.5, 24, 5.4, tone(m, 0.55))] } }],
  habit: [['පුරුදු tracker', 'Habit tracker'], 'check', (k, c, x) => { const [m, a, p] = c; const w = 1.79; const X = L + 27.5
    return { repeat: yearOf('month', Number(x.year), x.lang), els: [...title(k, c, x.t('මගේ පුරුදු', 'My habits'), '{month} {year}'), k.S('rect', L, 24, FULL, 6, m), k.T(x.t('පුරුද්ද', 'Habit'), L + 1.5, 24.9, 24, 3, { ...B, c: W, lines: 1 }), ...Array.from({ length: 16 }, (_, n) => k.T(String(n * 2 + 1), X + n * 2 * w - w / 2, 25.4, w * 2, 2.1, { ...B, ...mid, c: W, lines: 1 })),
      ...table(k, m, X, 30, Array(31).fill(w), 14, 6.4), ...Array.from({ length: 15 }, (_, i) => k.S('line', L, 30 + i * 6.4, 27.5, 0.22, tone(m, 0.5))), ...[['වේලාසන නැගිටීම', 'Wake up early'], ['පාඩම් පැය 2ක්', 'Study 2 hours'], ['ව්‍යායාම', 'Exercise'], ['පොතක් කියවීම', 'Read a book'], ['වතුර බීම', 'Drink water']].map(([si, en], i) => k.T(x.t(si, en), L + 1, 31.2 + i * 6.4, 26, 3, { c: INK, lines: 1 })),
      k.T(x.t('කරපු දවසට කොටුව පාට කරන්න.', 'Colour the box on each day you do it.'), L, 123, FULL, 3.4, { ...mid, c: SOFT, lines: 1 })] } }],
  week: [['සතියේ සැලැස්ම', 'Weekly planner'], 'grid', (k, c, x) => { const [m, a, p] = c
    return { repeat: yearOf('week', Number(x.year), x.lang), els: [...title(k, c, x.t('සතිය {n}', 'Week {n}')), k.T('{range}', 44, 9, 48, 3.8, { ...B, al: 'right', c: SOFT, lines: 1 }), ...x.cal.days.flatMap((d, i) => { const X = i % 2 ? 51.5 : L; const Yy = 23 + Math.floor(i / 2) * 28.8
      return [k.S('rect', X, Yy, 40.5, 26.4, i > 4 ? p : W, { stroke: tone(m, 0.5), sw: 0.25 }), k.S('rect', X, Yy, 9, 7.4, m), k.T(`{d${i}}`, X - 4, Yy + 0.9, 17, 5, { ...ST, ...mid, c: W, lines: 1 }), k.T(d, X + 11, Yy + 1.4, 28, 3.6, { ...B, c: m, lines: 1 }), ...rules(k, X + 2.4, Yy + 7.4, 35.7, 17, 5.4, tone(m, 0.65))] }),
      ...box(k, c, 51.5, 109.4, 40.5, 26.4, x.t('සතියේ ප්‍රධාන වැඩ', 'Main work this week')), ...ticks(k, m, 54, 117.6, 35, 3, 5.6)] } }],
  day: [['දිනපතා පිටුව', 'Daily page'], 'pencil', (k, c, x) => { const [m, a, p] = c
    return { repeat: yearOf('day', Number(x.year), x.lang), els: [k.S('rect', 0, 0, 100, 2.2, m), k.S('round', L, 6, 15, 14, m), k.T('{date}', L - 9, 7.4, 33, 9.6, { ...ST, ...mid, c: W, lines: 1 }), k.T('{day}', 27, 5.8, 40, 6, { ...Y, c: m, lines: 1 }), k.T('{month} {year}', 27, 13.8, 40, 3.6, { c: SOFT, lines: 1 }),
      k.T(x.t('අද මට දැනෙන්නේ', 'Today I feel'), 66, 6.2, 26, 2.8, { al: 'right', c: SOFT, lines: 1 }), ...['😄', '🙂', '😐', '😟', '😴'].map((e, i) => k.T(e, 66 + i * 5.3, 11.6, 5, 4, { ...mid, lh: 1.25 })),
      ...box(k, c, L, 24, 36, 111.5, x.t('කාලසටහන', 'Schedule'), W), ...Array.from({ length: 18 }, (_, i) => [k.T(String(((i + 4) % 12) + 1), L + 0.6, 32.6 + i * 5.7, 6, 2.9, { ...B, al: 'right', c: SOFT, lines: 1 }), k.S('line', L + 8.4, 37.4 + i * 5.7, 27.6, 0.2, tone(m, 0.6))]).flat(),
      ...box(k, c, 48, 24, 44, 26, x.t('අද ප්‍රධානම වැඩ 3', 'Top 3 today')), ...Array.from({ length: 3 }, (_, i) => [k.T(`${i + 1}.`, 50, 31.4 + i * 5.9, 4, 3.4, { ...B, c: m }), k.S('line', 55, 36.4 + i * 5.9, 34.5, 0.22, tone(m, 0.5))]).flat(),
      ...box(k, c, 48, 52.4, 44, 45, x.t('කරන්න තියෙන දේවල්', 'To do'), W), ...ticks(k, m, 50, 61, 39.5, 6, 5.9), k.T(x.t('වතුර', 'Water'), 48, 100, 10, 3.2, { ...B, c: m, lines: 1 }), ...Array.from({ length: 8 }, (_, i) => k.C('drop', 61.5 + i * 4, 102.4, 2.9, W, { h: 3.9, stroke: m, sw: 0.3 })),
      ...box(k, c, 48, 107.5, 44, 28, x.t('සටහන් / අද හොඳම දේ', 'Notes / best thing today')), ...rules(k, 50.4, 113, 39.2, 20, 5, tone(m, 0.55))] } }],
  timetable: [['කාලසටහන', 'Timetable'], 'clock', (k, c, x) => { const [m, a, p] = c; const cols = [13, ...Array(7).fill(10)]
    return { els: [...title(k, c, x.t('සතියේ කාලසටහන', 'Weekly timetable')), ...heads(k, m, L, 24, cols, [x.t('වේලාව', 'Time'), ...x.cal.brief], 7, 3.1), k.S('rect', L, 31, 13, 102, p), ...table(k, m, L, 31, cols, 12, 8.5)] } }],
  exam: [['ලකුණු සහ ඉලක්ක', 'Marks and targets'], 'trophy', (k, c, x) => { const [m, a, p] = c; const cols = [27, 14, 14, 14, 14]
    return { els: [...title(k, c, x.t('මගේ ලකුණු', 'My marks')), ...heads(k, m, L, 24, cols, [x.t('විෂය', 'Subject'), x.t('ඉලක්කය', 'Target'), x.t('1 වාරය', 'Term 1'), x.t('2 වාරය', 'Term 2'), x.t('3 වාරය', 'Term 3')], 7, 3), k.S('rect', L + 27, 31, 14, 72, p), ...table(k, m, L, 31, cols, 10, 7.2),
      ...box(k, c, L, 108, FULL, 28, x.t('වැඩි කරගන්න ඕන තැන්', 'Where I need to improve')), ...rules(k, L + 2.4, 113, FULL - 4.8, 21, 5.4, tone(m, 0.55))] } }],
  lesson: [['පාඩම් සැලැස්ම', 'Lesson plan'], 'book', (k, c, x) => { const [m, a, p] = c
    return { repeat: { kind: 'copy', n: 20 }, els: [...title(k, c, x.t('පාඩම් සැලැස්ම', 'Lesson plan'), x.t('අංකය {n}', 'No. {n}')), ...[['දිනය', 'Date'], ['ශ්‍රේණිය', 'Grade'], ['පාඩම', 'Lesson'], ['කාලය', 'Time']].flatMap(([si, en], i) => { const X = i % 2 ? 51.5 : L; const Yy = 23 + Math.floor(i / 2) * 8; return [k.T(x.t(si, en), X, Yy, 15, 3.6, { ...B, c: m, lines: 1 }), k.S('line', X + 15, Yy + 5, 25.5, 0.25, tone(m, 0.4))] }),
      ...[['අරමුණු', 'Aims', 21], ['උගන්වන පියවර', 'Teaching steps', 33], ['උදාහරණ සහ ප්‍රශ්න', 'Examples and questions', 21], ['ගෙදර වැඩ', 'Homework', 15]].map(([si, en, h], i, all) => { const Yy = 41 + all.slice(0, i).reduce((s, v) => s + v[2] + 1.6, 0); return [...box(k, c, L, Yy, FULL, h, x.t(si, en)), ...rules(k, L + 2.4, Yy + 5, FULL - 4.8, h - 6, 5, tone(m, 0.55))] }).flat()] } }],
  register: [['ළමයි සහ ගාස්තු', 'Students and fees'], 'cap', (k, c, x) => { const [m, a, p] = c; const cols = [6, 29, ...Array(12).fill(4)]
    return { repeat: { kind: 'copy', n: 4 }, els: [...title(k, c, x.t('ළමයි සහ ගාස්තු', 'Students and fees'), x.year), k.T(x.t('පන්තිය: ', 'Class: ') + '........................................', L, 21, FULL, 3.6, { ...B, c: m, lines: 1 }), ...heads(k, m, L, 28, cols, ['#', x.t('නම', 'Name'), ...Array.from({ length: 12 }, (_, i) => String(i + 1))], 6, 2.6), ...table(k, m, L, 34, cols, 17, 5.8),
      k.T(x.t('1 – 12 කියන්නේ මාස. ගෙව්වම කොටුව ලකුණු කරන්න.', '1 – 12 are the months. Mark the box when the fee is paid.'), L, 134.5, 70, 2.9, { c: SOFT, lines: 1 })] } }],
  money: [['ආදායම් වියදම්', 'Income and spending'], 'calc', (k, c, x) => { const [m, a, p] = c; const cols = [13, 38, 16, 16]
    return { repeat: yearOf('month', Number(x.year), x.lang), els: [...title(k, c, x.t('ආදායම් වියදම්', 'Income and spending'), '{month} {year}'), ...heads(k, m, L, 24, cols, [x.t('දිනය', 'Date'), x.t('විස්තරය', 'Details'), x.t('ආදායම', 'Income'), x.t('වියදම', 'Spent')], 7, 3), ...table(k, m, L, 31, cols, 15, 6), ...[x.t('එකතුව', 'Total'), x.t('ඉතිරිය', 'Saved')].flatMap((n, i) => [k.S('rect', i ? 51.5 : L, 125, 40.5, 10, p), k.T(n, i ? 54 : L + 2.5, 127.4, 20, 3.8, { ...B, c: m, lines: 1 })])] } }],
  special: [['විශේෂ දින', 'Special dates'], 'bell', (k, c, x) => { const [m, a, p] = c
    return { els: [...title(k, c, x.t('උපන් දින සහ විශේෂ දින', 'Birthdays and special dates')), ...x.cal.months.flatMap((n, i) => { const X = L + (i % 3) * 28.2; const Yy = 23 + Math.floor(i / 3) * 28.6; return [k.S('rect', X, Yy, 26.6, 26.6, i % 2 ? W : p, { stroke: tone(m, 0.5), sw: 0.25 }), k.T(n, X + 2, Yy + 1.6, 22, 3.6, { ...B, c: m, lines: 1 }), ...rules(k, X + 2, Yy + 5, 22.6, 20, 5, tone(m, 0.6))] })] } }],
  memory: [['මතකයන් (photos)', 'Memories (photos)'], 'image', (k, c, x) => { const [m, a, p] = c
    return { bg: p, els: [k.T(x.t('ලස්සන මතකයන්', 'Happy memories'), L, 6, FULL, 8, { ...Y, ...mid, c: m, lines: 1 }), ...[[9, 24, -3], [53, 28, 3], [10, 80, 2], [52, 82, -3]].flatMap(([X, Yy, rot]) => [k.S('rect', X, Yy, 38, 46, W, { rot, sh: 'soft', shSize: 30, shDist: 20 }), k.P(null, X + 2.5, Yy + 2.5, 33, 33, { rot }), k.S('tape', X + 11, Yy - 3, 16, 5, a, { rot: rot * 2, opacity: 80 })])] } }],
  notes: [['සටහන් පිටු', 'Notes'], 'text', (k, c, x) => ({ repeat: { kind: 'copy', n: 10 }, els: [...title(k, c, x.t('සටහන්', 'Notes')), ...rules(k, L, 20, FULL, 116, 6.1, tone(c[0], 0.6))] })],
}
export const INSIDE = Object.fromEntries(Object.entries(inside).map(([key, [[si, en], icon]]) => [key, { si, en, icon }]))

// What is ticked at first for each kind of person.
export const KINDS = {
  student: { si: 'ළමයෙක්ට', en: 'For a student', on: ['owner', 'year', 'vision', 'goals', 'target', 'timetable', 'exam', 'month', 'day', 'notes'] },
  teacher: { si: 'ගුරුවරයෙක්ට', en: 'For a teacher', on: ['owner', 'year', 'goals', 'target', 'timetable', 'register', 'lesson', 'month', 'week', 'money', 'notes'] },
  self: { si: 'තමන්ටම', en: 'For myself', on: ['owner', 'year', 'vision', 'goals', 'target', 'special', 'month', 'habit', 'day', 'memory', 'notes'] },
  small: { si: 'පොඩි planner', en: 'Small planner', on: ['year', 'goals', 'month', 'week', 'notes'] },
}
// Books are put together in this order. Dated pages stay side by side so they can be sorted by date.
export const ORDER = ['owner', 'year', 'vision', 'goals', 'target', 'special', 'timetable', 'exam', 'register', 'lesson', 'month', 'habit', 'money', 'week', 'day', 'memory', 'notes']

const info = (o) => {
  const lang = o.lang === 'en' ? 'en' : 'si'; const t = (si, en) => (lang === 'en' ? en : si)
  return { lang, t, cal: CALENDAR[lang], year: String(o.year), name: o.name || t('ඔබේ නම', 'Your name'), title: o.title || t('මගේ දිනපොත', 'My diary'), line: o.line || t('පාසල / පන්තිය', 'School / class'), motto: o.motto || t('හැම දවසක්ම අලුත් ආරම්භයක්.', 'Every day is a new start.') }
}
function make(fn, o) {
  const [w, h] = DIARY_SIZES[o.size] || DIARY_SIZES.A5; let repeat
  const look = o.photo ? { look: o.look || 'none', lookAmt: o.lookAmt ?? 100, zoom: o.zoom || 1, fx: o.fx ?? 50, fy: o.fy ?? 30, ph: undefined } : { fy: 12, zoom: 1.15 }
  const { pages: [page] } = build((k, c) => {
    const out = fn(k, c, { ...info(o), photo: (x, y, pw, ph, mask, more) => k.P('me', x, y, pw, ph, { mask, ...look, ...more }) })
    repeat = out.repeat
    return { bg: out.bg || W, els: out.els }
  }, o.color, w, h, parts, uid)
  return repeat ? { ...page, repeat } : page
}
export const coverPage = (key, o) => make((covers[key] || covers.royal)[1], o)
export const backPage = (o) => make(backCover, o)
export const insidePage = (key, o) => make(inside[key][2], o)
export const wrapUp = (o, pages) => {
  const [w, h] = DIARY_SIZES[o.size] || DIARY_SIZES.A5
  return { v: 1, w, h, assets: { me: o.photo || SAMPLES.kid }, pages, diary: { lang: o.lang, color: o.color, year: o.year, size: o.size } }
}
