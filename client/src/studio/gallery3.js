// Designs made with the photographs of photos.js. Same shape as the sets in gallery.js:
// key: [name, topic, colours, words to search by, (kit, colours) => page]
import { lang } from '../i18n.js'
import { mix } from '../canvas.js'
import { PHOTOS } from './photos.js'

const L = (si, en) => (lang === 'en' ? en : si)
const W = '#ffffff'
const dark = (c, t = 0.45) => mix(c, '#000000', t)
const tone = (c, t = 0.5) => mix(c, W, t)
const G = { f: 'gemunu', b: 1 }; const Y = { f: 'yaldevi', b: 1 }; const A = { f: 'abhaya', b: 1 }; const M = { f: 'maname' }; const SC = { f: 'script', lh: 1.2 }; const PF = { f: 'playfair', b: 1 }; const mid = { al: 'center' }
const on = (asset) => ({ type: 'image', asset })
const PHONE = '07X XXX XXXX'; const SIR = L('ගුරුවරයාගේ නම', "Teacher's name"); const PLACE = L('ඔබේ ආයතනය', 'Your institute')
const soft = { sh: 'soft', shDist: 22, shSize: 45 }
// A photo over the whole page (double click to put another), and a shade that keeps words on it easy to read.
const full = (k, name, o) => k.P(name, 0, 0, 100, k.H, o)
const shade = (k, y0, y1, c = '#000000', strong = 'cc') => k.S('rect', 0, y0, 100, y1 - y0, y0 ? c + '00' : c + strong, { fill2: y0 ? c + strong : c + '00', gdir: 'down' })
const veil = (k, c, opacity) => k.S('rect', 0, 0, 100, k.H, c, { opacity })
// A cut-out picture of the given width; its height follows.
const cut = (k, name, x, y, w, o) => k.P(name, x, y, w, w / PHOTOS[name][0], { ph: false, ...o })
const polaroid = (k, name, x, y, w, rot, words, o = {}) => {
  const h = w * 1.18; const t = (rot * Math.PI) / 180; const turn = (cx, cy) => { const [dx, dy] = [cx - w / 2, cy - h / 2]; return [x + w / 2 + dx * Math.cos(t) - dy * Math.sin(t), y + h / 2 + dx * Math.sin(t) + dy * Math.cos(t)] }
  const s = w * 0.88; const [px, py] = turn(w / 2, w * 0.06 + s / 2); const [wx, wy] = turn(w / 2, w * 1.055)
  return [k.S('rect', x, y, w, h, '#fffefb', { rot, sh: 'soft', shDist: 34, shSize: 60 }), k.P(name, px - s / 2, py - s / 2, s, s, { rot, ...o }), ...(words ? [k.T(words, wx - s / 2, wy - w * 0.065, s, w * 0.085, { ...M, ...mid, c: '#3a3530', lines: 1, rot })] : [])]
}
const pin = (k, x, y, s, c) => [k.C('circle', x + s * 0.12, y + s * 0.2, s, '#00000055', { sh: 'soft', shSize: 80 }), k.C('circle', x, y, s, c, { fill2: dark(c, 0.35), gdir: 'diag' }), k.C('circle', x - s * 0.18, y - s * 0.2, s * 0.3, W, { opacity: 65 })]
// The teacher's facts, with an icon before each.
const facts = (k, x, y, w, size, list, c, ic) => list.flatMap(([icon, text], i) => [k.I(icon, x + size * 0.6, y + size * 0.72 + i * size * 1.75, size * 1.15, ic), k.T(text, x + size * 1.75, y + i * size * 1.75, w - size * 1.75, size, { b: 1, c, lines: 1 })])
const WHEN = [['calendar', L('සෙනසුරාදා', 'Every Saturday')], ['clock', L('පෙ.ව. 8.00 – 10.30', '8.00 – 10.30 a.m.')], ['pin', L('නගර ශාලාව අසල', 'Near the town hall')]]

export const post = {
  flyhigh: [L('පියාසර කරන්න', 'Fly high'), 'quote', 'graphite', 'photo bird sky sunset motivation realistic new', (k) => ({ bg: '#1b1a14', els: [full(k, 'gull', { fx: 48 }), shade(k, 50, 100, '#0d0c08'),
    k.T('Fly high', 8, 59, 84, 19, { ...SC, ...mid, c: '#fff3cf', lines: 1 }), k.T(L('බය වෙන්න එපා. පියාපත් දිගහරින්න.', 'Do not be afraid. Open your wings.'), 12, 81, 76, 4.8, { ...M, ...mid, c: W, lines: 1 }), k.T(SIR, 30, 90.5, 40, 3, { ...mid, c: '#ffffffb3', lines: 1 })] })],
  morning: [L('සුබ උදෑසනක්', 'Good morning'), 'quote', 'sky', 'photo beach tree sky wish realistic new', (k) => ({ bg: '#1c6fd0', els: [full(k, 'shore', { fx: 49 }), shade(k, 0, 55, '#0a4fb5', 'b0'),
    k.T('Good morning', 8, 4, 84, 15, { ...SC, ...mid, c: W, lines: 1 }), k.T(L('සුබ උදෑසනක්!', 'Have a lovely day'), 10, 21, 80, 11, { ...M, ...mid, c: W, lines: 1 }), k.S('rect', 42, 38, 16, 0.35, W), k.T(L('අද දවස ඔබේ.', 'Today is yours.'), 20, 40, 60, 4.2, { ...mid, c: W, lines: 1 })] })],
  starnight: [L('සුබ රාත්‍රියක්', 'Good night'), 'quote', 'midnight', 'photo stars sky night wish realistic new', (k) => ({ bg: '#07253c', els: [full(k, 'stars', { fy: 100 }), veil(k, '#04182c', 38),
    k.T('Good night', 8, 18, 84, 19, { ...SC, ...mid, c: W, lines: 1 }), k.T(L('සුබ රාත්‍රියක්', 'Sweet dreams'), 10, 43, 80, 13, { ...M, ...mid, c: W, lines: 1 }), k.T(L('හොඳට නිදාගන්න. හෙට අලුත් පාඩමක්.', 'Rest well. Tomorrow is a new lesson.'), 14, 64, 72, 4.4, { ...mid, c: '#dff3ff', lines: 1 }), k.T(PLACE, 25, 84, 50, 3.4, { b: 1, ...mid, c: '#ffffffcc', lines: 1 })] })],
  memories: [L('චාරිකා මතක', 'Trip memories'), 'event', 'cocoa', 'photo polaroid scrapbook album trip realistic new', (k, [m, a]) => ({ bg: on('crumple'), els: [
    k.T(L('අපේ චාරිකාව', 'Our class trip'), 8, 8, 84, 12.5, { ...M, ...mid, c: dark(m, 0.2), lines: 1 }), k.T(L('2027 පෙබරවාරි', 'February 2027'), 20, 25, 60, 4.2, { b: 1, ...mid, c: m, lines: 1 }),
    ...polaroid(k, 'tea', 4, 40, 37, -9), ...polaroid(k, 'shore', 59, 41, 37, 8), ...polaroid(k, 'sigiriya', 29, 36, 43, -1, L('සීගිරිය', 'Sigiriya'), { zoom: 1.9, fx: 46, fy: 52 }), k.S('tape', 41, 32.5, 19, 6, mix(a, '#fff2c0', 0.4), { opacity: 82, rot: -3 })] })],
  pinned: [L('ඇලවූ පණිවිඩය', 'Pinned note'), 'notice', 'rust', 'paper note pin homework reminder realistic new', (k, [m, a]) => ({ bg: on('crumple'), els: [
    k.S('rect', 17, 16, 66, 68, '#fffdf4', { rot: 5, sh: 'soft', shDist: 50, shSize: 70 }), ...pin(k, 53, 19, 6, '#e2382f'), k.T(L('අද ගෙදර වැඩ', "Today's homework"), 22, 28, 56, 8, { ...M, ...mid, c: m, rot: 5, lines: 1 }), k.S('squiggle', 34, 41, 30, 2.2, a, { rot: 5 }),
    k.T(L('45 පිටුව, 1 – 5 ප්‍රශ්න.\nපැහැදිලිව පියවර ලියන්න.\nසඳුදා ගේන්න.', 'Page 45, questions 1 – 5.\nShow every step.\nBring it on Monday.'), 21, 47, 56, 5.3, { ...M, ...mid, c: '#2c2c2c', rot: 5, lh: 1.55 }), k.T(SIR, 24, 89, 52, 4, { b: 1, ...mid, c: dark(m, 0.1), lines: 1 })] })],
  tornquote: [L('ඉරූ කඩදාසිය', 'Torn paper'), 'quote', 'slate', 'torn paper quote motivation realistic new', (k, [m, a]) => ({ bg: m, els: [
    k.P('pages', -4, -4, 108, 30, { look: 'bw', ph: false }), k.P('pages', -4, 78, 108, 30, { look: 'bw', fy: 80, ph: false }), k.S('torn', -4, 15, 108, 72, tone(m, 0.06), { sh: 'soft', shDist: 12, shSize: 30 }),
    k.T('“', 40, 24, 20, 22, { ...PF, ...mid, c: a, lh: 0.9, lines: 1 }), ...k.stack(13, 39, 72, 74, [[L('දිනකට එක පියවරයි. එතකොට ඔබත් එතනට යනවා.', 'One step a day. You will get there.'), 9.5, { ...M, ...mid, c: W, lines: 3, lh: 1.35 }], [SIR, 3.8, { b: 1, ...mid, c: a, lines: 1 }]], { at: 'middle', gap: 4 })] })],
  bouquet: [L('මල් උපන්දිනය', 'Floral birthday'), 'event', 'rose', 'photo birthday flowers wish botanical new', (k, [m, a, p]) => ({ bg: '#f7f0e2', els: [
    k.C('blob', 88, 84, 74, tone(a, 0.35), { opacity: 70 }), k.C('circle', 31, 48, 62, '#dfe6d5'), k.P('miss', 2.5, 19.500, 57, 57, { mask: 'circle', fy: 5 }), cut(k, 'flower1', -6, 56, 44), cut(k, 'flower1', 67, -17, 42, { flip: true, rot: 8 }), cut(k, 'flower3', 24, 62, 26, { rot: 14 }),
    k.T('Happy', 54, 27, 42, 14, { ...SC, ...mid, c: m, lines: 1 }), k.T(L('සුබ\nඋපන්දිනයක්!', 'birthday!'), 55, 45, 41, 10, { ...M, ...mid, c: m, lh: 1.25 }), k.T(L('ඔබේ සිහින ඔක්කොම\nසැබෑ වේවා', 'May every dream\ncome true'), 57, 73, 37, 3.7, { b: 1, ...mid, c: dark(m, 0.2) })] })],
  poya: [L('පොහොය දිනය', 'Poya day'), 'event', 'plum', 'photo lotus poya vesak buddhist flower realistic new', (k) => ({ bg: '#04140f', els: [full(k, 'lotus', { fx: 50 }), shade(k, 0, 40, '#021510', 'b0'), shade(k, 64, 100, '#021510'),
    k.S('rect', 4, 4, 92, 92, 'none', { stroke: '#f0d48a', sw: 0.35 }), k.T(L('සුබ පොහොය දිනයක් වේවා!', 'A blessed Poya day'), 9, 9, 82, 9.5, { ...M, ...mid, c: '#ffe9b0', lines: 1 }), k.T(L('සිත සන්සුන් වේවා. ලොව ආලෝකවත් වේවා.', 'May every mind find peace.'), 12, 82, 76, 4.3, { ...mid, c: W, lines: 1 }), k.T(PLACE, 30, 89.3, 40, 3, { b: 1, ...mid, c: '#f0d48a', lines: 1 })] })],
  readmore: [L('පොතක් කියවමු', 'Read a book'), 'subject', 'cocoa', 'photo books library reading realistic new', (k, [, a]) => ({ bg: '#1a100b', els: [full(k, 'bookwall'), veil(k, '#120805', 62),
    k.T('Read', 8, 20, 84, 24, { ...SC, ...mid, c: a, lines: 1 }), k.T(L('පොතක් කියවමු', 'a good book'), 8, 47, 84, 14, { ...M, ...mid, c: W, lines: 1 }), k.T(L('හොඳ පොතක් ඉවර වුණාම\nහොඳ යාළුවෙක් ඈත් වුණා වගේ.', 'The last page of a good book\nfeels like leaving a friend.'), 14, 69, 72, 4, { ...mid, c: '#f4e7d6' })] })],
  curve: [L('වක්‍ර පන්ති දැන්වීම', 'Curved class advert'), 'class', 'mint', 'photo science class tuition modern new', (k, [m, a]) => ({ bg: W, els: [
    k.C('circle', 50, -8, 52, m), k.C('circle', 78, 66, 82, tone(m, 0.55)), k.C('circle', 82, 69, 76, m), k.P('microscope', 52, 37, 60, 60, { mask: 'circle', fx: 70 }), k.C('circle', 8, 124, 112, m), k.S('dotgrid', 7, 9, 16, 9, tone(m, 0.4)), k.T(PLACE, 30, 4, 40, 4.2, { b: 1, ...mid, c: W, lines: 1 }),
    k.T(L('විද්‍යා\nපන්ති', 'Science\nclasses'), 7, 22, 35, 15, { ...G, c: m, lh: 1.02 }), k.T(L('මුල සිට, පරීක්ෂණත් එක්ක', 'From the basics, with experiments'), 7.5, 55, 30, 3.3, { c: '#33423d', lines: 2 }), ...k.pill(L('10 – 11 ශ්‍රේණි', 'Grades 10 – 11'), 66, 20, 29, 8, a, dark(m, 0.5)), ...facts(k, 6, 83, 36, 3.6, [['phone', PHONE], ['calendar', L('සෙනසුරාදා 8.00', 'Saturdays at 8.00')]], W, a)] })],
  mosaic: [L('පින්තූර මොසෙයික්', 'Photo mosaic'), 'class', 'wine', 'photo grid collage books class new', (k, [m, a, p]) => ({ bg: '#f4f1ec', els: [
    k.P('bookwall', 7, 7, 42, 27, {}), k.P('planner', 51, 7, 42, 41, { fx: 12 }), k.P('oldbook', 51, 50, 42, 43, { fx: 30 }), k.S('rect', 7, 36, 42, 57, m), ...k.stack(11, 39, 90, 34, [['New', 11, { ...SC, c: a, lines: 1 }], [L('ඉගෙනීමේ සතුට අලුතෙන්', 'The joy of learning again'), 7.5, { ...M, c: W, lines: 4, lh: 1.3 }], [PHONE, 3.8, { b: 1, c: a, lines: 1 }]], { at: 'middle', gap: 2.5 })] })],
  strips: [L('තීරු තුනක්', 'Three strips'), 'quote', 'ocean', 'photo strips sky minimal quote new', (k, [m]) => ({ bg: W, els: [
    k.P('hotair', 0, 0, 32, 68, { fx: 40 }), k.P('gold', 34, 0, 32, 68, { fx: 14 }), k.P('peaks', 68, 0, 32, 68, { fx: 48 }), k.T(L('හැම උදෑසනක්ම අලුත් පටන් ගැනීමක්.', 'Every morning is a new beginning.'), 8, 75, 84, 6.4, { ...M, ...mid, c: dark(m, 0.2), lines: 1 }), k.S('rect', 46, 87, 8, 0.3, m), k.T(SIR, 25, 89.5, 50, 3, { b: 1, ...mid, c: m, lines: 1 })] })],
  notebook: [L('සටහන් පොත', 'Notebook'), 'time', 'rust', 'photo notebook desk lesson plan realistic new', (k, [m, a]) => ({ bg: '#e9e6e1', els: [full(k, 'notepad', { fx: 36, zoom: 1.02 }),
    k.T(L('මේ සතියේ පාඩම්', "This week's lessons"), 47, 17, 44, 6, { ...M, c: m, rot: -15, lines: 1 }), k.T(L('• වීජ ගණිතය\n• ත්‍රිකෝණ\n• පසුගිය පත්‍රයක්\n• ප්‍රශ්න පැයක්', '• Algebra\n• Triangles\n• A past paper\n• Question hour'), 52, 32, 38, 5, { ...M, c: '#3a3a3a', rot: -15, lh: 1.55 }), k.S('pill', 20, 88, 60, 8, m), ...k.stack(21, 88, 96, 58, [[SIR + '  •  ' + PHONE, 3.3, { b: 1, ...mid, c: W, lines: 1 }]], { at: 'middle' })] })],
  forward: [L('ඉදිරියටම', 'Only forward'), 'quote', 'candy', 'retro pastel stripes bold colourful new', (k, [m, a]) => ({ bg: '#f6ddc6', els: [
    ...['#f3d3b4', '#f2e3b3', '#cfe0c0', '#bcd7e6', '#d9c9ea'].map((c, i) => k.S('rect', i * 20, 0, 20, 100, c)), k.T(L('ඉදිරියටම\nයමු!', 'Only\nforward!'), 6, 28, 88, 22, { ...G, ...mid, c: '#fff8ea', lh: 1.08, effect: 'shadow', color2: m }),
    k.C('spark', 82, 15, 15, m), k.C('spark', 93, 26, 7, W), k.C('spark', 11, 15, 11, W), k.C('spark', 20, 24, 6, m), k.T(L('වැරදුණාට කමක් නැහැ, නවතින්න එපා.', 'Mistakes are fine. Just keep going.'), 12, 83, 76, 4.4, { b: 1, ...mid, c: dark(m, 0.35), lines: 1 })] })],
  bluehour: [L('නිල් ආලෝකය', 'Blue glow'), 'class', 'cobalt', 'gradient modern minimal class number new', (k, [m, a]) => ({ bg: { type: 'grad', color: dark(m, 0.72), color2: m, dir: 'diag' }, els: [
    k.C('circle', 84, 16, 110, tone(m, 0.6), { fill2: m + '00', gdir: 'radial', opacity: 85 }), k.C('circle', 8, 98, 80, a, { fill2: a + '00', gdir: 'radial', opacity: 30 }), k.T(L('නව කණ්ඩායම', 'NEW GROUP'), 15, 25, 70, 4, { b: 1, ...mid, c: tone(m, 0.75), lines: 1 }),
    k.T('2027', 5, 31, 90, 31, { f: 'bricolage', b: 1, ...mid, c: W, lh: 1, lines: 1 }), k.T(L('සාමාන්‍ය පෙළ ගණිතය', 'O/L Mathematics'), 10, 64, 80, 7, { ...Y, ...mid, c: W, lines: 1 }), k.T(PHONE, 25, 79, 50, 4.4, { ...mid, c: tone(m, 0.75), lines: 1 })] })],
  change: [L('සමනලයා', 'Butterfly'), 'quote', 'violet', 'butterfly change quote minimal botanical new', (k, [m]) => ({ bg: '#f5f2ec', els: [
    cut(k, 'butterfly', 58, 23, 38, { rot: 6 }), k.T(L('වෙනස් වෙන්න\nබය වෙන්න එපා.', 'Do not be afraid\nto change.'), 8, 34, 50, 7.2, { ...M, c: '#3b3a45', lh: 1.45 }), k.S('rect', 8.3, 61.5, 11, 0.35, m), k.T(SIR, 8, 64, 40, 3.5, { b: 1, c: m, lines: 1 })] })],
  thankteacher: [L('ගුරු දිනයට මල්', 'Flowers for a teacher'), 'event', 'rose', 'photo tulips teachers day thank you minimal new', (k, [m]) => ({ bg: '#f4f6f6', els: [full(k, 'tulips', { fx: 74 }),
    k.T('Thank you', 23, 47, 70, 15, { ...SC, al: 'right', c: m, lines: 1 }), k.T(L('ස්තූතියි ගුරුතුමනි', 'dear teacher'), 23, 66, 70, 8.6, { ...M, al: 'right', c: dark(m, 0.3), lines: 1 }), k.T(L('අකුරෙන් ලෝකය පෙන්වූ ඔබට', 'for opening the world to us'), 33, 82, 60, 3.8, { al: 'right', c: '#4a4a52', lines: 1 })] })],
  literature: [L('සාහිත්‍ය පන්තිය', 'Literature class'), 'class', 'forest', 'photo old book literature class vintage realistic new', (k, [, a]) => ({ bg: '#191413', els: [full(k, 'oldbook', { fx: 62 }), k.S('rect', 0, 0, 100, 100, '#0f0b0ae6', { fill2: '#0f0b0a00', gdir: 'down' }),
    k.T(L('සාහිත්‍යය', 'Literature'), 8, 9, 84, 18, { ...M, ...mid, c: '#fbeed7', lines: 1 }), k.T(L('කවියක් විඳගන්න, කතාවක් තේරුම්ගන්න', 'Feel a poem. Understand a story.'), 10, 33, 80, 4.3, { ...mid, c: '#f3e3c9', lines: 1 }), ...k.pill(L('11 ශ්‍රේණිය  •  ', 'Grade 11  •  ') + PHONE, 20, 86, 60, 8, '#fbeed7', '#2d1d14')] })],
}

export const flyer = {
  trip: [L('සීගිරි චාරිකාව', 'Sigiriya trip'), 'event', 'tangerine', 'photo trip sigiriya history tour realistic new', (k, [m, a]) => ({ bg: '#2e88bf', els: [full(k, 'sigiriya', { fx: 42, fy: 50 }), shade(k, 0, 62, '#0b4a78', 'a0'), shade(k, 84, k.H, '#0a1408', 'e6'),
    k.T('Explore', 8, 5, 84, 16, { ...SC, ...mid, c: a, lines: 1 }), k.T(L('සීගිරියට යමු!', 'Sigiriya'), 6, 25, 88, 17, { ...G, ...mid, c: W, lines: 1, effect: 'shadow', color2: '#00000080' }), k.T(L('ඉතිහාස පන්තියේ අධ්‍යාපන චාරිකාව', 'The history class field trip'), 10, 46, 80, 4.8, { b: 1, ...mid, c: W, lines: 1 }),
    k.S('ticket', 7, 98, 86, 31, '#fffaf0', soft), ...facts(k, 14, 103, 44, 4.1, [['calendar', L('2027 පෙබරවාරි 20', '20 February 2027')], ['clock', L('පෙ.ව. 5.00 පිටත් වේ', 'Leaving at 5.00 a.m.')], ['phone', PHONE]], dark(m, 0.5), m), k.S('dots', 46, 113, 24, 0.4, m, { rot: 90 }), k.T(L('ආසන', 'Seats'), 61, 103, 28, 4.6, { b: 1, ...mid, c: m, lines: 1 }), k.T('50', 61, 108, 28, 15, { f: 'bricolage', b: 1, ...mid, c: dark(m, 0.4), lh: 1.1, lines: 1 })] })],
  editorial: [L('සඟරා දැන්වීම', 'Magazine advert'), 'class', 'cocoa', 'photo books magazine editorial class tuition new', (k, [m, a, p]) => ({ bg: p, els: [
    k.P('shelf', 0, 0, 100, 66, { fx: 30 }), k.S('rect', 9, 54, 82, 42, m), ...k.stack(15, 56, 94, 70, [[L('2027 නව පන්ති', 'NEW CLASSES 2027'), 3.6, { b: 1, c: a, lines: 1 }], [L('සිංහල භාෂාව සහ සාහිත්‍යය', 'English language and literature'), 11, { ...M, c: W, lines: 2, lh: 1.25 }]], { at: 'middle', gap: 2.5 }),
    ...[[L('ශ්‍රේණි', 'Grades'), '9 – 11'], [L('දිනය', 'Day'), L('සෙනසුරාදා', 'Saturday')], [L('වෙලාව', 'Time'), '8.00 – 10.30']].flatMap(([t, v], i) => [k.S('rect', 9 + i * 28.5, 104, 25, 0.25, m), k.T(t, 9 + i * 28.5, 106, 25, 3, { c: '#6b6157', lines: 1 }), k.T(v, 9 + i * 28.5, 111, 25, 5, { ...Y, c: m, lines: 1 })]), k.T(SIR, 9, 127, 50, 5, { ...Y, c: m, lines: 1 }), ...k.pill(PHONE, 58, 126, 33, 8, a, dark(m, 0.3))] })],
  sciday: [L('විද්‍යා දිනය', 'Science day'), 'event', 'noir', 'photo torn paper collage science event microscope retro new', (k, [m, a, p]) => ({ bg: p, els: [
    k.S('grid', 0, 0, 100, k.H, mix(p, m, 0.1)), k.C('circle', 56, 58, 76, a), k.P('microscope', 0, 32, 100, 66, { look: 'bw', mask: 'torn', fx: 80, sh: 'soft', shDist: 14 }), k.S('tape', 6, 30, 27, 7, mix(a, '#ffe9a8', 0.65), { rot: -14, opacity: 88 }), k.S('tape', 70, 92, 27, 7, mix(a, '#ffe9a8', 0.65), { rot: -9, opacity: 88 }),
    k.T(L('විද්‍යා දිනය', 'Science day'), 5, 7, 90, 18.500, { ...G, ...mid, c: m, lines: 1 }), k.S('slant', 27, 101, 46, 10, a), k.T('2027.03.12', 29, 102.2, 42, 6, { f: 'bricolage', b: 1, ...mid, c: m, lines: 1 }), k.T(L('පරීක්ෂණ  •  ප්‍රදර්ශන  •  ප්‍රශ්න තරග', 'Experiments  •  Displays  •  Quizzes'), 6, 116, 88, 4.6, { b: 1, ...mid, c: m, lines: 1 }), k.S('rect', 0, 128, 100, k.H - 128, m), k.T(PLACE + '  •  ' + PHONE, 6, 132, 88, 4.2, { b: 1, ...mid, c: W, lines: 1 })] })],
  gardeninvite: [L('මල් ආරාධනය', 'Garden invitation'), 'event', 'jade', 'flowers botanical invitation prize giving elegant new', (k, [m, a]) => ({ bg: '#f8f3e8', els: [
    k.S('arch', 13, 15, 74, 112, '#fffdf8', { stroke: dark(a, 0.15), sw: 0.35, sh: 'soft', shSize: 30, shDist: 8 }), cut(k, 'flower1', 58, -12, 50, { flip: true }), cut(k, 'flower1', -8, 88, 52, { rot: -6 }), cut(k, 'flower3', 72, 97, 30, { rot: 12 }), cut(k, 'butterfly2', 8, 17, 15, { rot: -14 }),
    ...k.stack(23, 44, 104, 54, [[L('ඔබට ආදරයෙන් ආරාධනා', 'You are warmly invited'), 3.5, { b: 1, ...mid, c: m, lines: 1 }], [L('ත්‍යාග ප්‍රදානෝත්සවය', 'Prize giving'), 10.5, { ...M, ...mid, c: m, lines: 2, lh: 1.3 }], ['2027.01.15', 5.6, { ...PF, ...mid, c: dark(a, 0.25), lines: 1 }], [L('පස්වරු 3.00ට', 'at 3.00 p.m.'), 3.8, { ...mid, c: '#44504b', lines: 1 }], [PLACE, 3.8, { b: 1, ...mid, c: m, lines: 1 }]], { at: 'middle', gap: 3.2 })] })],
  greencamp: [L('පරිසර කඳවුර', 'Nature camp'), 'event', 'forest', 'photo nature environment camp tree field realistic new', (k, [m, a]) => ({ bg: m, els: [
    k.P('field', 0, 0, 100, 84, { fx: 52 }), k.S('wave', -2, 68, 104, 26, a), k.S('wave', -2, 72, 104, 26, m), k.S('rect', 0, 96, 100, k.H - 96, m), k.T(L('පරිසර\nකඳවුර', 'Nature\ncamp'), 7, 9, 44, 15, { ...G, c: dark(m, 0.1), lh: 1.04 }), k.T(L('ගස් හඳුනාගමු, කුරුල්ලන් නරඹමු, පැළයක් සිටුවමු.', 'Know the trees, watch the birds, plant a seedling.'), 8, 98, 84, 5.2, { ...M, c: W, lines: 2, lh: 1.4 }),
    ...facts(k, 8, 117, 54, 4, [['calendar', L('2027 මාර්තු 6', '6 March 2027')], ['user', L('6 – 9 ශ්‍රේණි', 'Grades 6 – 9')], ['phone', PHONE]], W, a), k.C('burst', 80, 123, 27, a), k.T(L('නොමිලේ', 'Free'), 69, 119, 22, 6.4, { ...G, ...mid, c: m, lines: 1 })] })],
  revision: [L('පුනරීක්ෂණ', 'Revision class'), 'exam', 'cobalt', 'photo open books revision exam class new', (k, [m, a]) => ({ bg: m, els: [full(k, 'pages'), veil(k, m, 84), k.S('rect', 5, 5, 90, k.H - 10, 'none', { stroke: W, sw: 0.35, opacity: 60 }),
    ...k.pill(L('සා.පෙළ 2027', 'O/L 2027'), 32, 15, 36, 8.5, a, dark(m, 0.4)), k.T(L('අවසන්\nපුනරීක්ෂණය', 'Final\nrevision'), 7, 31, 86, 18, { ...G, ...mid, c: W, lh: 1.06 }), k.T(L('දින 10යි  •  පත්‍ර 10යි  •  සම්පූර්ණ සාකච්ඡාව', '10 days  •  10 papers  •  full discussion'), 9, 75, 82, 4.4, { b: 1, ...mid, c: a, lines: 1 }), ...facts(k, 26, 92, 58, 4.8, WHEN, W, a), k.T(PHONE, 15, 122, 70, 8, { f: 'bricolage', b: 1, ...mid, c: a, lines: 1 })] })],
}

export const story = {
  highlands: [L('කඳුකරය', 'Highlands'), 'quote', 'forest', 'photo tea hills nature quote realistic new', (k) => ({ bg: '#cfe0e8', els: [full(k, 'tea', { fx: 30 }), shade(k, 0, 90, '#12415a', '99'),
    k.T('Breathe', 8, 22, 84, 21, { ...SC, ...mid, c: W, lines: 1 }), k.T(L('හුස්මක් ගන්න.\nආයෙත් පටන් ගන්න.', 'Take a breath.\nBegin again.'), 8, 52, 84, 9, { ...M, ...mid, c: W, lh: 1.45 }), k.T(SIR, 20, 162, 60, 4, { b: 1, ...mid, c: W, lines: 1 })] })],
  examwish: [L('විභාගයට සුබ පැතුම්', 'Exam wishes'), 'exam', 'tangerine', 'photo balloons sky exam good luck realistic new', (k, [m]) => ({ bg: '#e9dcc6', els: [full(k, 'hotair', { fx: 55 }),
    k.T('Good luck', 8, 23, 84, 19, { ...SC, ...mid, c: m, lines: 1 }), k.T(L('විභාගයට\nසුබ පැතුම්!', 'for your\nexam!'), 8, 48, 84, 14.5, { ...M, ...mid, c: dark(m, 0.4), lh: 1.25 }), k.T(L('ඔබට පුළුවන්. අපි දන්නවා.', 'You can do it. We know it.'), 12, 165, 76, 4.8, { b: 1, ...mid, c: dark(m, 0.4), lines: 1 })] })],
  album: [L('පන්ති ඇල්බමය', 'Class album'), 'event', 'rust', 'polaroid photo album class memory realistic new', (k, [m, a]) => ({ bg: on('crumple'), els: [
    k.T(L('අපේ පන්තිය', 'Our class'), 8, 20, 84, 14, { ...M, ...mid, c: m, lines: 1 }), ...polaroid(k, 'worktable', 9, 43, 56, -6), ...polaroid(k, 'field', 38, 105, 52, 7, L('චාරිකාව', 'Out together'), { fx: 85 }), k.S('tape', 24, 39, 24, 7, mix(a, '#fff2c0', 0.4), { opacity: 82, rot: -10 }), cut(k, 'flower2', 5, 113, 26, { rot: -12 })] })],
  countpeaks: [L('තව දවස් 30යි', '30 days left'), 'exam', 'slate', 'photo mountain countdown exam days torn new', (k, [m, a]) => ({ bg: m, els: [
    k.P('peaks', 0, 0, 100, 112, { fx: 46 }), k.S('torn', -4, 92, 108, 110, m, { sh: 'soft', shDist: 10, shSize: 24 }), k.T(L('විභාගයට තව', 'The exam is in'), 8, 109, 84, 6.5, { b: 1, ...mid, c: tone(m, 0.75), lines: 1 }), k.T('30', 8, 114, 84, 34, { f: 'bricolage', b: 1, ...mid, c: a, lh: 1.05, lines: 1 }), k.T(L('දවසයි', 'days'), 8, 150, 84, 9, { ...G, ...mid, c: W, lines: 1 })] })],
}

export const thumb = {
  microlab: [L('අන්වීක්ෂය', 'Microscope'), 'subject', 'mint', 'youtube photo science lab realistic new', (k, [m, a]) => ({ bg: '#1a100c', els: [full(k, 'microscope', { fy: 70 }), k.S('rect', 0, 0, 72, k.H, dark(m, 0.5), { fill2: dark(m, 0.5) + '00', gdir: 'right' }), k.T(L('සෛලය\nඇතුළේ', 'Inside\na cell'), 5, 8, 58, 15, { ...G, c: W, lh: 1.05 }), ...k.pill(L('10 ශ්‍රේණිය  •  පාඩම 3', 'Grade 10  •  Lesson 3'), 5, 44, 42, 7.5, a, dark(m, 0.5))] })],
  kingdoms: [L('ඉතිහාස පාඩම', 'History lesson'), 'subject', 'rust', 'youtube photo history sigiriya realistic new', (k, [m, a]) => ({ bg: '#2e88bf', els: [full(k, 'sigiriya', { zoom: 1.25, fx: 47, fy: 62 }), shade(k, 30, k.H, '#1a0d05', 'e0'), k.T(L('කාශ්‍යප රජුගේ කතාව', 'The story of King Kashyapa'), 5, 36, 90, 10.5, { ...G, c: W, lines: 1, effect: 'shadow', color2: '#000000' }), ...k.pill(L('ඉතිහාසය', 'History'), 5, 5, 24, 7.5, a, dark(m, 0.3))] })],
}

export const banner = {
  tealine: [L('තේ වතු cover', 'Hill country cover'), 'brand', 'forest', 'facebook cover photo nature hills new', (k) => ({ bg: '#cfe0e8', els: [full(k, 'tea', { fy: 62 }), shade(k, 0, 40, '#12415a', '99'), k.T(PLACE, 8, 8, 84, 11, { ...M, ...mid, c: W, lines: 1 }), k.T(L('දැනුමෙන් උසට', 'Learning takes you higher'), 20, 25, 60, 4, { ...mid, c: W, lines: 1 })] })],
  calmdesk: [L('සන්සුන් cover', 'Calm desk cover'), 'brand', 'lilac', 'facebook cover photo notebook minimal pastel new', (k, [m]) => ({ bg: '#e6e2f6', els: [full(k, 'planner', { fy: 70 }), k.T(PLACE, 48, 12, 47, 8, { ...M, c: dark(m, 0.25), lines: 1 }), k.S('rect', 48.4, 25.5, 9, 0.35, m), k.T(L('ගණිතය  •  විද්‍යාව  •  ඉංග්‍රීසි', 'Maths  •  Science  •  English'), 48, 28, 47, 3, { b: 1, c: dark(m, 0.35), lines: 1 }), k.T(PHONE, 48, 34.5, 47, 3.4, { c: m, lines: 1 })] })],
}

export const cert = {
  botanical: [L('මල් සහතිකය', 'Botanical certificate'), 'award', 'jade', 'certificate flowers botanical elegant new', (k, [m, a]) => ({ bg: '#fbf7ee', els: [
    k.S('rect', 4, 4, 92, k.H - 8, 'none', { stroke: dark(a, 0.15), sw: 0.3 }), cut(k, 'flower1', -4, 38, 31, { rot: -8 }), cut(k, 'flower1', 75, -3, 31, { flip: true, rot: 4 }), cut(k, 'butterfly', 8, 8, 9, { rot: -12 }),
    k.T('Certificate', 22, 8, 56, 8.6, { ...SC, ...mid, c: dark(a, 0.25), lines: 1 }), k.T(L('දක්ෂතා සහතිකය', 'of excellence'), 20, 19, 60, 5.6, { ...M, ...mid, c: m, lines: 1 }), k.T(L('මෙම සහතිකය පිරිනමන්නේ', 'This is presented to'), 25, 29, 50, 2.3, { ...mid, c: '#4b5651', lines: 1 }), k.T(L('සිසුවාගේ නම', "Student's name"), 22, 33.500, 56, 6.4, { ...M, ...mid, c: dark(m, 0.1), lines: 1 }), k.S('rect', 30, 43.500, 40, 0.2, dark(a, 0.15)),
    k.T(L('2027 වාර පරීක්ෂණයේ විශිෂ්ට දක්ෂතා සඳහා', 'for outstanding work in the 2027 term test'), 27, 45.5, 46, 2.4, { ...mid, c: '#4b5651', lines: 2 }), ...[[32, L('දිනය', 'Date')], [52, L('අත්සන', 'Signature')]].flatMap(([x, t]) => [k.S('rect', x, 58, 16, 0.15, m), k.T(t, x, 58.8, 16, 2.1, { ...mid, c: m, lines: 1 })])] })],
}

// A4 covers for a class note book or a set of papers.
const edition = (photo, o, title, sub, words, color) => [title[lang === 'en' ? 1 : 0], 'subject', color, `cover book tute photo ${words} realistic new`, (k, [m, a, p]) => ({ bg: p, els: o.look(k, [m, a, p], photo, L(...title), L(...sub)) })]
const windowed = (k, [m, a], photo, title, sub) => [k.P(photo, 0, 0, 100, 92, { fx: 50 }), k.S('rect', 10, 72, 80, 46, W, { sh: 'soft', shSize: 24, shDist: 8 }), k.S('rect', 10, 72, 1.6, 46, a), ...k.stack(17, 74, 116, 67, [[sub, 4, { b: 1, c: dark(a, 0.3), lines: 1 }], [title, 15, { ...M, c: m, lines: 2, lh: 1.25 }], [L('11 ශ්‍රේණිය  •  2027', 'Grade 11  •  2027'), 4.4, { c: '#4a5560', lines: 1 }]], { at: 'middle', gap: 2.5 }), k.T(SIR, 10, 125, 50, 4.4, { b: 1, c: m, lines: 1 }), k.T(PLACE, 50, 125, 40, 4.4, { al: 'right', c: m, lines: 1 })]
const dramatic = (k, [m, a], photo, title, sub) => [full(k, photo), shade(k, 0, 70, dark(m, 0.5), 'e6'), shade(k, 95, k.H, dark(m, 0.5), 'e6'), k.T(sub, 10, 9, 80, 4.6, { b: 1, ...mid, c: a, lines: 1 }), k.T(title, 8, 17, 84, 17, { ...M, ...mid, c: W, lines: 1 }), k.S('rect', 42, 41, 16, 0.4, a), k.T(L('11 ශ්‍රේණිය  •  2027', 'Grade 11  •  2027'), 15, 43.5, 70, 5, { ...mid, c: W, lines: 1 }), k.T(SIR, 10, 126, 80, 5, { b: 1, ...mid, c: W, lines: 1 })]
const halves = (k, [m, a], photo, title, sub) => [k.S('rect', 0, 0, 100, k.H, m), k.P(photo, 46, 0, 54, k.H), k.C('circle', 46, 52, 30, a), k.T('2027', 32, 46.5, 28, 9, { f: 'bricolage', b: 1, ...mid, c: m, lines: 1 }), ...k.stack(7, 72, 118, 36, [[sub, 3.6, { b: 1, c: a, lines: 2 }], [title, 12, { ...M, c: W, lines: 2, lh: 1.25 }]], { gap: 2 }), k.T(SIR, 7, 126, 36, 4, { b: 1, c: W, lines: 1 })]
export const cover = {
  sinhala: edition('oldbook', { look: windowed }, ['සාහිත්‍යය', 'Literature'], ['රසවින්දන සටහන්', 'Appreciation notes'], 'sinhala literature old book', 'wine'),
  history: edition('sigiriya', { look: dramatic }, ['ඉතිහාසය', 'History'], ['පැරණි රාජධානි', 'Ancient kingdoms'], 'history sigiriya kingdom', 'rust'),
  biology: edition('microscope', { look: dramatic }, ['විද්‍යාව', 'Science'], ['ඒකක සටහන් සහ ප්‍රශ්න', 'Unit notes and questions'], 'science biology microscope', 'jade'),
  geography: edition('tea', { look: windowed }, ['භූගෝල විද්‍යාව', 'Geography'], ['අපේ රට, අපේ ලෝකය', 'Our country, our world'], 'geography tea hills', 'forest'),
  papers: edition('pages', { look: halves }, ['පසුගිය පත්‍ර', 'Past papers'], ['පිළිතුරු සමඟ', 'With answers'], 'past papers exam books', 'cobalt'),
  flowers: [L('මල් කවරය', 'Botanical cover'), 'subject', 'wine', 'cover book flowers botanical elegant new', (k, [m, a]) => ({ bg: '#f6efe1', els: [
    k.S('rect', 6, 6, 88, k.H - 12, 'none', { stroke: m, sw: 0.35 }), cut(k, 'flower3', 32, 64, 36), cut(k, 'butterfly', 71, 66, 16, { rot: 14 }), cut(k, 'butterfly2', 14, 82, 14, { rot: -16 }), k.T(L('කෙටි කතා සහ කවි', 'Poems and short stories'), 12, 16, 76, 4.2, { b: 1, ...mid, c: dark(a, 0.45), lines: 1 }), k.T(L('සිංහල සාහිත්‍යය', 'English literature'), 11, 25, 78, 14, { ...M, ...mid, c: m, lines: 2, lh: 1.25 }), k.T(SIR, 20, 128.500, 60, 4, { ...mid, c: m, lines: 1 })] })],
}

export const slides = {
  storybook: [L('Photo slides', 'Photo deck'), 'class', 'forest', 'presentation photo nature lesson realistic new', (k, [m, a, p]) => [
    { bg: m, els: [full(k, 'peaks', { fy: 60 }), veil(k, dark(m, 0.5), 45), k.T(L('කඳු හැදෙන හැටි', 'How mountains form'), 8, 17, 84, 11, { ...M, ...mid, c: W, lines: 1 }), k.S('rect', 45, 34, 10, 0.3, a), k.T(L('භූගෝල විද්‍යාව  •  10 ශ්‍රේණිය', 'Geography  •  Grade 10'), 20, 36, 60, 3.2, { ...mid, c: W, lines: 1 })] },
    { bg: p, els: [k.P('tea', 0, 0, 44, k.H, { fx: 30 }), k.T(L('අද ඉගෙන ගන්නේ', 'Today'), 50, 7, 44, 6.4, { ...M, c: m, lines: 1 }), ...[L('කඳු වර්ග තුන', 'The three kinds of mountain'), L('ලංකාවේ මධ්‍යම කඳුකරය', 'Our central highlands'), L('කඳු රකින්නේ ඇයි?', 'Why protect them?')].flatMap((t, i) => [k.T('0' + (i + 1), 50, 19 + i * 11, 9, 6, { ...PF, c: dark(a, 0.25), lines: 1 }), k.T(t, 60, 20.4 + i * 11, 35, 3.2, { b: 1, c: '#2d3a34', lines: 2 })])] },
    { bg: p, els: [k.T(L('පින්තූර තුනක්', 'Three pictures'), 6, 4.5, 80, 6, { ...M, c: m, lines: 1 }), ...[['sigiriya', L('සීගිරිය', 'Sigiriya')], ['field', L('කෙත', 'Field')], ['shore', L('වෙරළ', 'Shore')]].flatMap(([n, t], i) => [k.P(n, 6 + i * 30, 15, 28, 29, { mask: 'round' }), k.T(t, 6 + i * 30, 46, 28, 3.2, { b: 1, ...mid, c: m, lines: 1 })])] },
    { bg: m, els: [full(k, 'gold', { fy: 70 }), shade(k, 0, 40, dark(m, 0.3), 'cc'), k.T(L('ප්‍රශ්න තියෙනවද?', 'Any questions?'), 8, 5, 84, 11, { ...M, ...mid, c: W, lines: 1 }), k.T(L('ගෙදර වැඩ: 45 පිටුව', 'Homework: page 45'), 48, 24, 44, 3.4, { ...mid, c: W, lines: 1 })] },
  ]],
}
