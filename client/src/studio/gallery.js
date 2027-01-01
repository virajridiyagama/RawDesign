import { lang } from '../i18n.js'
import { mix } from '../canvas.js'
import { COLORS } from '../templates.js'
import { SAMPLES } from './people.js'
import * as painted from './gallery2.js'
import * as real from './gallery3.js'
import { photoUrl } from './photos.js'
import { sceneAsset } from './scenes.js'
import { wrap } from './render.js'

// Gallery designs, all our own. Each is built from ordinary elements, so everything
// can be changed. Positions are in hundredths of the page's width, both ways.
const L = (si, en) => (lang === 'en' ? en : si)
const W = '#ffffff'

const dark = (c, t = 0.45) => mix(c, '#000000', t)
const tone = (c, t = 0.5) => mix(c, W, t)
const G = { f: 'gemunu', b: 1 }; const Y = { f: 'yaldevi', b: 1 }; const A = { f: 'abhaya', b: 1 }; const ST = { f: 'stick', b: 1 }; const B = { b: 1 }

function tools(w, h, el) {
  const u = w / 100
  // Text shrinks until it takes no more than the given number of lines.
  const T = (text, x, y, tw, size, o = {}) => {
    const { f = 'noto', b, c = '#12152b', al = 'left', lines, lh = f === 'noto' ? 1.42 : 1.16, ...rest } = o
    const make = (s) => ({ text, x: x * u, y: y * u, w: tw * u, size: s * u, lh, family: f, bold: Boolean(b), align: al, color: c, ...rest })
    let s = size
    const max = lines || text.split('\n').length
    const whole = text.replace(/\n/g, ' ')
    const good = (e) => { const l = wrap(e); return l.length <= max && l.join(' ') === whole } // no word cut in two
    while (s > size * 0.35 && !good({ ...make(s), italic: false })) s *= 0.95
    return el.text(make(s))
  }
  const S = (shape, x, y, sw, sh, fill, o) => el.shape(shape, sw * u, sh * u, { x: x * u, y: y * u, fill, ...o, ...(o?.sw && { sw: o.sw * u }) })
  const C = (shape, cx, cy, sw, fill, { h: sh = sw, ...o } = {}) => S(shape, cx - sw / 2, cy - sh / 2, sw, sh, fill, o)
  const I = (icon, cx, cy, s, fill, o) => el.icon(icon, s * u, { x: (cx - s / 2) * u, y: (cy - s / 2) * u, fill, ...o })
  const P = (asset, x, y, pw, ph, o) => el.image(asset, pw * u, ph * u, { x: x * u, y: y * u, ph: true, ...o, ...(o?.sw && { sw: o.sw * u }) })
  // Lines of text one under another. at: top, middle or bottom of the space from y0 to y1.
  const stack = (x, y0, y1, tw, rows, { at = 'top', gap = 1.5, ...all } = {}) => {
    let made; let total; let fit = 1
    do {
      made = rows.map(([text, size, o]) => T(text, x, 0, tw, size * fit, { ...all, ...o }))
      total = made.reduce((s, e, i) => s + e.h + (i ? (rows[i][2]?.gap ?? gap) * u : 0), 0)
      fit *= 0.95
    } while (total > (y1 - y0) * u && fit > 0.4)
    let y = at === 'middle' ? ((y0 + y1) * u - total) / 2 : at === 'bottom' ? y1 * u - total : y0 * u
    return made.map((e, i) => { if (i) y += (rows[i][2]?.gap ?? gap) * u; const r = { ...e, y }; y += e.h; return r })
  }
  const pill = (text, x, y, pw, ph, fill, c, o = {}) => [S(o.shape || 'pill', x, y, pw, ph, fill, o.box), ...stack(x + 1, y, y + ph, pw - 2, [[text, ph * 0.5, { c, b: 1, al: 'center', lines: 1, ...o }]], { at: 'middle' })]
  return { T, S, C, I, P, stack, pill, H: (h / w) * 100 }
}

const T_ = {
  phone: '07X XXX XXXX', sir: L('ගුරුවරයාගේ නම', 'Teacher\'s name'), place: L('ඔබේ ආයතනය', 'Your institute'),
  maths: L('ගණිතය', 'Maths'), science: L('විද්‍යාව', 'Science'), g11: L('11 ශ්‍රේණිය', 'Grade 11'), newClass: L('නව පන්ති ආරම්භය', 'New classes begin'),
  join: L('දැන්ම ලියාපදිංචි වන්න', 'Register now'), days: [L('සඳුදා', 'Monday'), L('බදාදා', 'Wednesday'), L('සිකුරාදා', 'Friday'), L('සෙනසුරාදා', 'Saturday'), L('ඉරිදා', 'Sunday')],
}
const glowBg = (k, a, b, c) => [k.C('circle', 12, 8, 110, a, { fill2: a + '00', gdir: 'radial' }), k.C('circle', 96, k.H * 0.38, 105, b, { fill2: b + '00', gdir: 'radial' }), k.C('circle', 22, k.H * 0.98, 115, c, { fill2: c + '00', gdir: 'radial' })]

// ---------------- square posts ----------------
const post = {
  sticker: [L('Sticker පන්තිය', 'Sticker class'), 'class', 'candy', 'new class photo teacher', (k, [m, a, p]) => ({ bg: m, els: [
    k.C('rays', 66, 58, 170, tone(m, 0.12), { opacity: 60 }), k.C('blob', 72, 62, 66, a), k.P('sir', 44, 28, 62, 72, { outline: 34, sh: 'soft', shDist: 20 }),
    k.T(L('නව\nපන්ති', 'New\nclass'), 6, 5, 60, 20, { ...G, c: W, lh: 1.02 }), ...k.pill(L('ආරම්භය', 'starting'), 6, 52, 36, 13, a, dark(m, 0.6), { ...G, box: { rot: 356 }, rot: 356 }),
    k.T(L('11 ශ්‍රේණිය\nගණිතය', 'Grade 11\nMaths'), 6, 69, 40, 5.4, { b: 1, c: W }), k.S('rect', 0, 88, 100, 12, dark(m, 0.55)), k.I('phone', 9, 94, 5.5, a), k.T(T_.phone, 14, 90.8, 40, 4.6, { b: 1, c: W }), k.T(T_.sir, 52, 90.8, 42, 4.4, { al: 'right', c: W, lines: 1 }), k.C('spark', 90, 13, 12, a), k.C('spark', 80, 22, 6, W)] })],
  bento: ['Bento', 'class', 'sky2', 'grid modern class photo', (k, [m, a, p]) => ({ bg: mix(p, m, 0.06), els: [
    k.S('round', 5, 5, 58, 52, m, { fill2: tone(m, 0.25) }), ...k.stack(10, 5, 57, 48, [[T_.g11, 4.4, { b: 1, c: a }], [L('ගණිතය අලුත්ම පන්තිය', 'New maths class'), 10, { ...Y, c: W, lines: 3 }], [L('මුල සිටම, තේරෙන විදිහට', 'From the basics, made clear'), 3.8, { c: '#ffffffd9', lines: 2 }]], { at: 'middle', gap: 2 }),
    k.S('round', 66, 5, 29, 52, a), k.P('miss', 66, 13, 29, 44, { mask: 'round', fy: 0 }), k.S('round', 5, 60, 28, 35, a), k.I('calendar', 13, 69, 8, dark(m, 0.3)), ...k.stack(9, 74, 93, 22, [[L('ජනවාරි', 'January'), 3.6, { c: dark(m, 0.4) }], ['12', 11, { ...Y, c: dark(m, 0.3) }]], { at: 'middle', gap: 0 }),
    k.S('round', 36, 60, 59, 16, W), k.I('clock', 43, 68, 7, m), k.T(L('සෙනසුරාදා පෙ.ව. 8.00', 'Saturday 8.00 a.m.'), 49, 64.6, 44, 4.4, { b: 1, c: dark(m, 0.4) }), k.S('round', 36, 79, 59, 16, dark(m, 0.5)), k.I('phone', 43, 87, 7, a), k.T(T_.phone, 49, 83.4, 44, 5, { b: 1, c: W })] })],
  giant: [L('යෝධ අකුරු', 'Giant type'), 'class', 'lime', 'bold typography', (k, [m, a, p]) => ({ bg: a, els: [
    k.T(L('බය\nවෙන්න\nඑපා.', 'Do\nnot\nfear.'), 6, 6, 92, 25, { ...ST, c: m, lh: 1.0 }), k.S('squiggle', 6, 77, 44, 5, m), k.T(L('ගණිතය අපි බලාගන්නම්.', 'Leave the maths to us.'), 6, 84, 58, 5.4, { b: 1, c: m, lines: 2 }), k.C('circle', 82, 81, 27, m), k.T(L('11\nශ්‍රේණිය', 'Grade\n11'), 70, 72.5, 24, 5.8, { b: 1, al: 'center', c: a, lh: 1.3 })] })],
  collage: ['Collage', 'class', 'noir', 'torn paper retro collage', (k, [m, a, p]) => ({ bg: p, els: [
    k.S('grid', 0, 0, 100, 100, mix(p, m, 0.09)), k.C('circle', 60, 38, 62, a), k.P('miss', 30, 6, 60, 66, { look: 'bw', outline: 16, sh: 'hard', shColor: '#00000059', shDist: 28 }), k.S('torn', -3, 57, 106, 50, W, { sh: 'soft', shDist: 12, shSize: 30 }),
    k.S('tape', 8, 53, 26, 7, mix(a, '#ffe9a8', 0.6), { rot: 354, opacity: 88 }), k.T(L('මේ අවුරුද්දේ', 'This year'), 8, 63, 50, 6.5, { f: lang === 'en' ? 'caveat' : 'abhaya', b: 1, c: a }), k.T(L('A සාමාර්ථයක්ම ගමු!', 'Let us get that A!'), 8, 71, 84, 12, { ...G, c: m, lines: 1 }), k.T(L('සාමාන්‍ය පෙළ විද්‍යාව', 'O/L Science') + '  •  ' + T_.phone, 8, 87, 84, 4.4, { b: 1, c: m, lines: 1 }), k.C('star', 88, 12, 14, m, { rot: 14 })] })],
  aura: [L('ආලෝකය', 'Aura'), 'class', 'violet', 'gradient mesh glass modern', (k, [m, a]) => ({ bg: dark(m, 0.35), els: [
    ...glowBg(k, tone(m, 0.35), a, '#ff6fa8'), k.S('round', 9, 17, 82, 62, '#ffffff', { opacity: 20 }), k.S('round', 9, 17, 82, 62, 'none', { stroke: '#ffffff', sw: 0.25, opacity: 70 }),
    ...k.pill('ONLINE', 15, 23, 24, 7.5, W, dark(m)), ...k.stack(15, 34, 74, 70, [[L('රසායන විද්‍යාව', 'Chemistry'), 14, { ...Y, c: W, lines: 2 }], [L('උසස් පෙළ 2027 • සිද්ධාන්ත සහ ප්‍රශ්න', 'A/L 2027 • Theory and papers'), 4.6, { c: W, lines: 2 }]], { at: 'middle', gap: 3 }), k.T(T_.sir, 9, 86, 50, 4.8, { b: 1, c: W }), k.T(T_.phone, 55, 86, 36, 4.8, { b: 1, al: 'right', c: W })] })],
  live: [L('අද රෑ Live', 'Live tonight'), 'class', 'noir', 'zoom online live', (k, [m, a]) => ({ bg: m, els: [
    k.S('grid', 0, 0, 100, 100, tone(m, 0.09)), k.C('circle', 78, 60, 90, a, { fill2: a + '00', gdir: 'radial', opacity: 75 }), k.P('sir', 48, 30, 56, 70, { soft: 'bottom', softAmt: 28 }),
    ...k.pill('● LIVE', 7, 8, 26, 9.5, a, m), k.T(L('අද රෑ\n8.00ට', 'Tonight\nat 8.00'), 7, 24, 62, 17, { ...G, c: W, lh: 1.08 }), k.S('rect', 7, 63, 14, 1.2, a), k.T(L('පසුගිය ප්‍රශ්න\nපත්‍ර සාකච්ඡාව', 'Past paper\ndiscussion'), 7, 67, 46, 5.4, { b: 1, c: W }), k.T(L('නොමිලේ', 'Free entry'), 7, 87, 40, 5.4, { b: 1, c: a })] })],
  quiz: [L('ප්‍රශ්නය', 'Quick quiz'), 'exam', 'tangerine', 'question mcq', (k, [m, a, p]) => ({ bg: m, els: [
    k.C('circle', 8, 6, 46, tone(m, 0.14)), k.C('circle', 96, 96, 50, dark(m, 0.18)), ...k.pill(L('දවසේ ප්‍රශ්නය', 'Question of the day'), 26, 6, 48, 9, a, dark(m, 0.5)), k.S('round', 7, 20, 86, 31, W, { sh: 'soft', shDist: 14 }), ...k.stack(12, 20, 51, 76, [[L('3x + 5 = 20 නම්, x හි අගය කීයද?', 'If 3x + 5 = 20, what is x?'), 7.6, { ...Y, al: 'center', c: dark(m, 0.5), lines: 3 }]], { at: 'middle' }),
    ...['3', '5', '8', '15'].flatMap((v, i) => { const x = i % 2 ? 51.5 : 7; const y = i > 1 ? 74 : 56; return [k.S('round', x, y, 41.5, 15, i % 2 ? a : p), k.C('circle', x + 8, y + 7.5, 9, m), k.T('ABCD'[i], x + 3.5, y + 4, 9, 4.8, { b: 1, al: 'center', c: W }), k.T(v, x + 15, y + 2.6, 22, 7, { b: 1, c: dark(m, 0.5) })] }), k.T(L('පිළිතුර comment කරන්න', 'Comment your answer'), 10, 91.5, 80, 4.2, { b: 1, al: 'center', c: W })] })],
  results: [L('විශිෂ්ට ප්‍රතිඵල', 'Top results'), 'result', 'cobalt', 'exam results photo students', (k, [m, a, p]) => ({ bg: m, els: [
    k.C('rays', 50, 60, 170, tone(m, 0.1), { opacity: 70 }), k.S('confetti', 0, 0, 100, 52, a), k.T(L('සුබ පැතුම්!', 'Congratulations!'), 6, 7, 88, 15, { ...G, al: 'center', c: W, lines: 1 }), k.T(L('සාමාන්‍ය පෙළ ගණිතය 2026', 'O/L Mathematics 2026'), 8, 26, 84, 5, { b: 1, al: 'center', c: a }),
    ...[['kid', 20, 27], ['miss', 50, 34], ['kid', 80, 27]].flatMap(([who, x, s], i) => [k.C('circle', x, 56, s, a), k.P(who, x - s * 0.45, 56 - s * 0.45, s * 0.9, s * 0.9, { mask: 'circle', fy: 8, zoom: 1.15, look: i === 1 ? 'sunny' : 'none' }), k.C('scallop', x + s * 0.36, 56 + s * 0.36, 12, W), k.T('A', x + s * 0.36 - 6, 56 + s * 0.36 - 4.7, 12, 8, { ...Y, al: 'center', c: m }), k.T(L('සිසුවාගේ නම', 'Student name'), x - 15, 78, 30, 3.8, { b: 1, al: 'center', c: W })]),
    k.S('rect', 0, 89, 100, 11, a), k.T(T_.place + '  •  ' + T_.phone, 5, 91.3, 90, 4.4, { b: 1, al: 'center', c: dark(m, 0.4), lines: 1 })] })],
  week: [L('සතියේ කාලසටහන', 'Weekly timetable'), 'time', 'mint', 'timetable schedule', (k, [m, a, p]) => ({ bg: p, els: [
    k.S('rect', 0, 0, 100, 27, m), k.S('wave', 0, 21, 100, 12, p), k.T(L('පන්ති කාලසටහන', 'Class timetable'), 7, 5.5, 72, 10.5, { ...G, c: W, lines: 1 }), k.C('circle', 88, 12, 16, a), k.I('calendar', 88, 12, 9, m),
    ...[['6', '4.00'], ['8', '4.30'], ['9', '5.00'], ['10', '8.00'], ['11', '10.30']].flatMap(([g, t], i) => { const y = 34 + i * 11.4; return [k.S('round', 7, y, 86, 9.8, i % 2 ? mix(p, m, 0.12) : W), k.S('round', 7, y, 3, 9.8, i % 2 ? a : m), k.T(T_.days[i], 14, y + 2, 32, 4.3, { b: 1, c: m }), k.T(L(`${g} ශ්‍රේණිය`, `Grade ${g}`), 44, y + 2, 28, 4.3, { c: '#2b3040' }), k.T(t, 72, y + 2, 18, 4.3, { b: 1, al: 'right', c: m })] }), k.T(T_.sir + '  •  ' + T_.phone, 7, 92.6, 86, 3.9, { al: 'center', b: 1, c: m, lines: 1 })] })],
  editorial: [L('වදනක්', 'Editorial quote'), 'quote', 'cocoa', 'quote motivation', (k, [m, a, p]) => ({ bg: p, els: [
    k.C('arch', 74, 66, 44, a, { h: 68 }), k.P('desk', 55, 38, 38, 56, { mask: 'arch', look: 'film', fx: 22 }), k.T('“', 5, 1, 22, 34, { ...A, c: a, lh: 1 }), ...k.stack(7, 22, 80, 43, [[L('අද කියවන පිටුව හෙට ඔබේ ජයග්‍රහණයයි.', 'The page you read today is the win you hold tomorrow.'), 8.6, { ...A, c: m, lines: 6, lh: 1.25 }]], { at: 'middle' }), k.S('rect', 7, 85, 12, 0.6, m), k.T(T_.sir, 7, 88, 44, 4, { c: m })] })],
  tips: [L('ඉඟි පහක්', 'Five tips'), 'exam', 'ocean', 'checklist tips study', (k, [m, a, p]) => ({ bg: mix(m, a, 0.2), els: [
    k.S('round', 9, 10, 82, 83, dark(m, 0.3), { rot: 3 }), k.S('round', 9, 9, 82, 83, W), k.S('lines', 9, 30, 82, 60, '#dbe5f2'), k.S('rect', 19, 9, 0.5, 83, '#f08a8a'), ...[15, 30, 45, 60, 75].map((x) => k.C('circle', x + 5, 9.5, 4, m)), k.T(L('විභාගයට කලින්\nකරන්න ඕන 5ක්', '5 things to do\nbefore the exam'), 23, 14.5, 64, 7.6, { ...Y, c: m, lh: 1.25 }),
    ...[L('පසුගිය පත්‍ර කරන්න', 'Do past papers'), L('වෙලාව මනින්න', 'Time yourself'), L('වැරදි ලියාගන්න', 'Write down mistakes'), L('කෙටි සටහන් හදන්න', 'Make short notes'), L('හොඳට නිදාගන්න', 'Sleep well')].flatMap((t, i) => [k.C('circle', 27, 41 + i * 10, 6, a), k.I('check', 27, 41 + i * 10, 4, dark(m, 0.3)), k.T(t, 33, 38 + i * 10, 54, 4.8, { b: 1, c: '#25304a', lines: 1 })])] })],
  countdown: [L('දින ගණන', 'Countdown'), 'exam', 'rust', 'days left exam number', (k, [m, a, p]) => ({ bg: a, els: [
    k.C('rays', 50, 50, 170, mix(a, m, 0.12)), k.C('scallop', 50, 47, 72, m), k.C('ring', 50, 47, 64, a, { opacity: 25 }), k.T(L('විභාගයට තව', 'Exam is in'), 20, 18.5, 60, 6.4, { ...Y, al: 'center', c: a }), k.T('30', 12, 26, 76, 34, { ...ST, al: 'center', c: W, lh: 1 }), k.T(L('දින', 'days'), 25, 60, 50, 8.5, { ...Y, al: 'center', c: a }), k.S('banner', 8, 80, 84, 13, dark(m, 0.4)), ...k.stack(16, 80, 93, 68, [[L('අවසන් පුනරීක්ෂණය අරඹමු', 'Start the final revision'), 5.4, { b: 1, al: 'center', c: W, lines: 1 }]], { at: 'middle' })] })],
  avurudu: [L('අලුත් අවුරුද්ද', 'New Year'), 'event', 'tangerine', 'avurudu sinhala new year festival', (k, [m, a, p]) => ({ bg: { type: 'grad', color: '#ffb52e', color2: m, dir: 'down' }, els: [
    k.C('rays', 50, 45, 180, '#fff3c4', { opacity: 35 }), k.C('circle', 50, 45, 62, '#fff6dc', { sh: 'glow', shColor: '#fff0a8', shSize: 70 }), k.C('flower', 50, 45, 72, 'none', { stroke: '#fff6dc', sw: 0.6 }), ...k.stack(24, 24, 66, 52, [[L('සුබ', 'Happy'), 9, { ...A, al: 'center', c: m }], [L('අලුත් අවුරුද්දක් වේවා', 'Sinhala and Tamil New Year'), 11, { ...A, al: 'center', c: dark(m, 0.35), lines: 3 }]], { at: 'middle', gap: 0 }),
    ...[8, 26, 74, 92].map((x, i) => k.C('leaf', x, 9, 20, i % 2 ? '#2f8f4e' : '#1f6f3c', { rot: [130, 100, 170, 140][i], h: 12 })), k.S('hill', -5, 78, 110, 30, dark(m, 0.35)), ...[14, 50, 86].map((x) => k.C('clover', x, 90, 10, '#ffd24a')), k.T(T_.place, 20, 90 - 12, 60, 4.6, { b: 1, al: 'center', c: W })] })],
  vesak: [L('වෙසක්', 'Vesak'), 'event', 'midnight', 'vesak lantern poya festival', (k, [m, a]) => ({ bg: { type: 'grad', color: '#0a1238', color2: '#3a2a7a', dir: 'down' }, els: [
    k.S('confetti', 0, 0, 100, 60, '#ffffff', { opacity: 35 }), k.C('circle', 76, 22, 24, '#fff4cf', { sh: 'glow', shColor: '#ffe9a0', shSize: 90 }), ...[[20, 22, 22, '#ff8a5c'], [46, 14, 15, '#ffd35c']].flatMap(([x, y, s, c]) => [k.S('rect', x - 0.15, 0, 0.3, y - s / 2, '#ffffff', { opacity: 60 }), k.C('hexagon', x, y, s, c, { fill2: '#fff0b8', gdir: 'radial', sh: 'glow', shColor: c, shSize: 90 }), k.C('hexagon', x, y, s * 0.55, 'none', { stroke: '#ffffff', sw: 0.4 }), ...[-0.32, 0, 0.32].map((d) => k.S('rtriangle', x + d * s - s * 0.09, y + s * 0.5, s * 0.18, s * 0.5, c, { opacity: 85 }))]),
    ...k.stack(8, 45, 90, 84, [[L('සුබ වෙසක් මංගල්‍යයක් වේවා!', 'Wishing you a blessed Vesak'), 13, { ...A, al: 'center', c: '#fff4cf', lines: 2 }], [L('ලොවම ආලෝකවත් වේවා', 'May light reach everyone'), 5, { al: 'center', c: W }], [T_.place, 4.4, { b: 1, al: 'center', c: '#ffd35c', gap: 4 }]], { at: 'middle', gap: 2.5 })] })],
  thanks: [L('ගුරු දිනය', 'Teachers\' Day'), 'event', 'rose', 'teachers day flowers thank you', (k, [m, a, p]) => ({ bg: p, els: [
    ...[[6, 8, 34, a, 8], [94, 12, 28, m, 0], [4, 92, 30, m, 0], [95, 90, 38, a, 20], [30, 98, 20, tone(m, 0.5), 5], [72, 3, 20, tone(m, 0.5), 5]].flatMap(([x, y, s, c, r]) => [k.C('flower', x, y, s, c, { rot: r }), k.C('circle', x, y, s * 0.28, '#ffd84d')]), k.C('circle', 50, 50, 68, W, { sh: 'soft', shDist: 10, shSize: 60 }), k.C('circle', 50, 50, 64, 'none', { stroke: a, sw: 0.5 }), k.I('cap', 50, 27, 12, m), ...k.stack(24, 33, 76, 52, [[L('සුබ ගුරු දිනයක් වේවා!', 'Happy Teachers\' Day!'), 10, { ...A, al: 'center', c: m, lines: 3 }], [L('දැනුම දුන් ඔබට ස්තූතියි', 'Thank you for teaching us'), 4.2, { al: 'center', c: dark(m, 0.3), lines: 2 }]], { at: 'middle', gap: 2 })] })],
  kids: [L('පොඩි පන්තිය', 'Little ones'), 'kids', 'sky', 'primary kids rainbow', (k, [m, a, p]) => ({ bg: '#bfe6ff', els: [
    k.S('rainbow', 52, 22, 60, 34, '#ff8f70'), k.C('circle', 14, 14, 20, '#ffd84d', { sh: 'glow', shColor: '#fff1a0', shSize: 80 }), k.S('cloud', 60, 8, 30, 13, W), k.S('cloud', 24, 18, 20, 9, W), k.S('hill', -10, 60, 80, 50, '#7fce7a'), k.S('hill', 30, 66, 90, 46, '#5bb765'), k.P('kid', 56, 36, 46, 56, { outline: 30, sh: 'soft', shDist: 12 }),
    k.T(L('පුංචි අපේ\nපන්තිය', 'Our little\nclass'), 5, 31, 58, 12.5, { ...G, c: m, effect: 'outline', color2: W, lh: 1.12 }), ...k.pill(L('1 – 5 ශ්‍රේණි', 'Grades 1 – 5'), 6, 63, 40, 10, '#ff6a4d', W), k.S('rect', 0, 88, 100, 12, m), k.T(L('සෙල්ලමෙන් ඉගෙන ගමු', 'Learn through play') + '  •  ' + T_.phone, 5, 91, 90, 4.2, { b: 1, al: 'center', c: W, lines: 1 })] })],
  blueprint: [L('විද්‍යා සැලැස්ම', 'Blueprint'), 'subject', 'cobalt', 'physics science diagram', (k, [m, a]) => ({ bg: m, els: [
    k.S('grid', 0, 0, 100, 100, tone(m, 0.16)), k.C('circle', 76, 32, 46, 'none', { stroke: '#ffffff', sw: 0.3, opacity: 70 }), k.I('atom', 76, 32, 36, W), k.S('dash', 6, 70, 88, 0.35, W), ...k.pill(L('ඒකකය 04', 'Unit 04'), 7, 8, 28, 8, a, dark(m)), k.T(L('පරමාණුක\nව්‍යුහය', 'Atomic\nstructure'), 7, 41, 86, 12.5, { ...Y, c: W, lh: 1.12 }), k.T(L('උසස් පෙළ භෞතික විද්‍යාව', 'A/L Physics'), 7, 75, 70, 5.4, { b: 1, c: a }), k.T(T_.sir, 7, 85, 60, 4.4, { c: W }), k.I('ruler', 88, 85, 14, W, { opacity: 80 })] })],
  notice: [L('විශේෂ දැනුම්දීම', 'Notice'), 'notice', 'slate', 'notice announcement', (k, [m, a, p]) => ({ bg: m, els: [
    k.S('checker', 0, 0, 100, 6, a), k.S('checker', 0, 94, 100, 6, a), k.S('page', 11, 14, 78, 73, p, { sh: 'soft', shDist: 16 }), k.C('circle', 50, 15, 5, '#e23b3b', { sh: 'soft', shDist: 50, shSize: 60 }), k.C('circle', 22, 29, 13, a), k.I('bell', 22, 29, 8, dark(m)), k.T(L('විශේෂ\nදැනුම්දීමයි', 'Special\nnotice'), 32, 21, 50, 8, { ...G, c: m }), k.S('rect', 17, 43, 66, 0.4, mix(p, m, 0.4)), ...k.stack(17, 46, 82, 66, [[L('මේ සතියේ සෙනසුරාදා පන්තිය ඉරිදා පෙ.ව. 8.00ට පැවැත්වේ.', 'This Saturday\'s class will be held on Sunday at 8.00 a.m.'), 5.6, { b: 1, c: '#25304a', lines: 4 }], [T_.sir, 4.2, { c: m, gap: 3 }]], { at: 'middle' })] })],
}

// ---------------- A5 flyers ----------------
const flyer = {
  hero: [L('පන්ති flyer', 'Class flyer'), 'class', 'cobalt', 'photo teacher tuition', (k, [m, a, p]) => ({ bg: p, els: [
    k.S('rect', 0, 0, 100, 142, m), k.C('rays', 62, 52, 170, tone(m, 0.1), { opacity: 60 }), k.C('circle', 68, 56, 62, a), k.P('sir', 36, 22, 64, 62, { outline: 18, fy: 0 }), k.S('wave', 0, 74, 100, 14.2, p), k.S('rect', 0, 88, 100, 54, p), k.T(T_.place, 7, 6, 60, 4, { b: 1, c: a }), k.T(L('ගණිතය\nපහසුවෙන්', 'Easy\nmaths'), 7, 13, 74, 15, { ...G, c: W, lh: 1.08 }), ...k.pill(T_.g11, 7, 51, 30, 8, a, dark(m, 0.4)),
    ...[['check', L('සිද්ධාන්ත සරලව', 'Clear theory')], ['pencil', L('සතිපතා ප්‍රශ්න පත්‍ර', 'Weekly papers')], ['trophy', L('තනි තනි අවධානය', 'Personal attention')]].flatMap(([i, t], n) => [k.C('circle', 13, 93 + n * 10, 8, m), k.I(i, 13, 93 + n * 10, 5, W), k.T(t, 20, 90 + n * 10, 40, 4.4, { b: 1, c: dark(m, 0.4), lines: 1 })]),
    k.S('round', 62, 89, 31, 28, a), k.T(L('සෙනසුරාදා', 'Saturday'), 63, 93, 29, 4.2, { b: 1, al: 'center', c: dark(m, 0.4) }), k.T('8.00', 63, 99, 29, 11, { ...ST, al: 'center', c: m, lh: 1 }), k.S('rect', 0, 124, 100, 18, dark(m, 0.4)), k.I('phone', 11, 133, 7, a), k.T(T_.phone, 18, 129.2, 42, 5.2, { b: 1, c: W, lines: 1 }), k.T(T_.sir, 62, 129.8, 32, 4.2, { al: 'right', c: W, lines: 1 })] })],
  seminar: [L('සම්මන්ත්‍රණය', 'Seminar'), 'event', 'violet', 'seminar workshop gradient', (k, [m, a]) => ({ bg: dark(m, 0.45), els: [
    ...glowBg(k, tone(m, 0.3), a, '#ff6fa8'), k.T(L('නොමිලේ', 'Free'), 8, 9, 50, 6, { b: 1, c: a }), k.T(L('උසස් පෙළ\nදැනුවත් කිරීමේ\nසම්මන්ත්‍රණය', 'A/L\nguidance\nseminar'), 8, 18, 86, 14, { ...Y, c: W, lh: 1.16 }), k.S('round', 8, 74, 84, 40, '#ffffff', { opacity: 18 }),
    ...[['calendar', L('දිනය', 'Date'), L('2027 ජනවාරි 16', '16 January 2027')], ['clock', L('වේලාව', 'Time'), L('පෙ.ව. 9.00', '9.00 a.m.')], ['pin', L('ස්ථානය', 'Place'), L('නගර ශාලාව', 'Town Hall')]].flatMap(([i, n, t], j) => [k.I(i, 17, 81.5 + j * 12.2, 7, a), k.T(n, 25, 79 + j * 12.2, 22, 3.6, { c: '#ffffffd0' }), k.T(t, 45, 78.4 + j * 12.2, 44, 4.6, { b: 1, c: W, lines: 1 })]), ...k.pill(L('ඔබේ ආසනය වෙන් කරගන්න', 'Reserve your seat'), 8, 120, 58, 11, a, dark(m)), k.T(T_.phone, 67, 122.6, 27, 4.4, { b: 1, al: 'right', c: W })] })],
  swiss: ['Swiss', 'class', 'noir', 'minimal bold clean', (k, [m, a, p]) => ({ bg: p, els: [
    k.C('circle', 74, 96, 78, a), k.T(L('සිංහල\nසාහිත්‍යය', 'Sinhala\nliterature'), 7, 9, 88, 19, { ...ST, c: m, lh: 1.05 }), k.S('rect', 7, 54, 86, 0.5, m), k.T(L('රසාස්වාදය\nවිචාරය\nප්‍රශ්න පත්‍ර', 'Appreciation\nCriticism\nPapers'), 7, 58, 40, 4.6, { b: 1, c: m }), k.T(L('10 – 11\nශ්‍රේණි', 'Grades\n10 – 11'), 58, 58, 35, 4.6, { b: 1, al: 'right', c: m }), k.P('miss', 41, 74, 58, 64, { look: 'noir', fy: 0 }), k.S('rect', 0, 127, 100, 15, m), k.T(T_.sir, 7, 131.4, 50, 4.6, { b: 1, c: W }), k.T(T_.phone, 55, 131.4, 38, 4.6, { b: 1, al: 'right', c: a })] })],
  courses: [L('පන්ති ලැයිස්තුව', 'Course list'), 'time', 'mint', 'subjects list institute', (k, [m, a, p]) => ({ bg: m, els: [
    k.C('ring', 96, 4, 60, tone(m, 0.16)), k.C('ring', 2, 138, 66, tone(m, 0.16)), k.T(T_.place, 8, 9, 84, 9, { ...G, c: a, lines: 1 }), k.T(L('2027 නව පන්ති', 'New classes 2027'), 8, 21, 80, 6, { b: 1, c: W }),
    ...[[L('ගණිතය', 'Mathematics'), 'calc', '6 – 11'], [L('විද්‍යාව', 'Science'), 'flask', '6 – 11'], [L('ඉංග්‍රීසි', 'English'), 'book', '3 – 11'], [L('ඉතිහාසය', 'History'), 'globe', '10 – 11'], [L('සංගීතය', 'Music'), 'music', '6 – 9']].flatMap(([n, i, g], j) => { const y = 34 + j * 16.6; return [k.S('round', 8, y, 84, 14, j % 2 ? a : p), k.C('circle', 17.5, y + 7, 10, m), k.I(i, 17.5, y + 7, 6, W), k.T(n, 26, y + 3.6, 40, 5.2, { b: 1, c: dark(m, 0.4), lines: 1 }), k.T(g, 64, y + 3.6, 24, 5.2, { ...Y, al: 'right', c: m })] }), k.I('phone', 12, 128, 7, a), k.T(T_.phone, 19, 124, 60, 6, { b: 1, c: W })] })],
  camp: [L('නිවාඩු කඳවුර', 'Holiday camp'), 'kids', 'sky', 'kids camp school holiday', (k, [m, a]) => ({ bg: '#aee3ff', els: [
    k.C('circle', 82, 16, 26, '#ffd84d', { sh: 'glow', shColor: '#fff3b0', shSize: 90 }), k.S('cloud', 6, 10, 34, 14, W), k.S('cloud', 58, 32, 26, 11, W), k.S('hill', -20, 70, 90, 80, '#8fd68a'), k.S('hill', 30, 78, 100, 70, '#5bb765'), k.P('kid', -6, 62, 54, 60, { outline: 26 }), k.P('miss', 44, 58, 60, 66, { outline: 26 }), k.T(L('නිවාඩු\nකඳවුර', 'Holiday\ncamp'), 6, 27, 88, 17, { ...G, al: 'center', c: m, effect: 'outline', color2: W, lh: 1.05 }), k.S('rect', 0, 112, 100, 30, m), k.S('zigzag', 0, 109, 100, 5, a), ...['🎨 ' + L('චිත්‍ර', 'Art'), '🎵 ' + L('සංගීතය', 'Music'), '⚽ ' + L('ක්‍රීඩා', 'Sports')].flatMap((t, i) => k.pill(t, 6 + i * 30, 118, 28, 8.5, W, m)), k.T(L('දෙසැම්බර් 20 – 24', '20 – 24 December') + '  •  ' + T_.phone, 6, 130.5, 88, 4.6, { b: 1, al: 'center', c: a, lines: 1 })] })],
  invite: [L('ආරාධනා පත්‍රය', 'Invitation'), 'event', 'jade', 'invitation elegant gold prize giving', (k, [m, a, p]) => ({ bg: m, els: [
    k.S('rect', 4, 4, 92, 133.9, 'none', { stroke: a, sw: 0.35 }), k.S('arch', 12, 12, 76, 118, p), k.S('arch', 14, 14.5, 72, 113.5, 'none', { stroke: a, sw: 0.4 }), k.I('cap', 50, 31, 15, a), ...k.stack(21, 41, 124, 58, [[L('සාදර ආරාධනාවයි', 'You are invited'), 4.6, { al: 'center', c: dark(m, 0.1) }], [L('වාර්ෂික ත්‍යාග ප්‍රදානෝත්සවය', 'Annual prize giving'), 11, { ...A, al: 'center', c: m, lines: 3 }], [L('2027 පෙබරවාරි 14, ඉරිදා\nපෙ.ව. 9.00ට', 'Sunday, 14 February 2027\nat 9.00 a.m.'), 4.6, { b: 1, al: 'center', c: m, gap: 6 }], [L('ප්‍රධාන ශාලාවේදී', 'In the main hall'), 4.2, { al: 'center', c: m }], [T_.place, 4.6, { b: 1, al: 'center', c: mix(a, '#000000', 0.45), gap: 7 }]], { at: 'middle', gap: 3 })] })],
  duo: [L('පාට දෙකේ', 'Two tone'), 'class', 'lilac', 'split photo english class', (k, [m, a, p]) => ({ bg: a, els: [
    k.S('rect', 0, 0, 50, 142, m), k.P('miss', 12, 40, 76, 82, { outline: 14, outColor: W }), k.T(L('ඉංග්‍රීසි', 'English'), 4, 10, 92, 21, { ...G, al: 'center', c: W, lines: 1, effect: 'shadow', color2: dark(m, 0.4) }), k.T(L('බයක් නැතුව කතා කරමු', 'Speak without fear'), 8, 34, 84, 5.4, { b: 1, al: 'center', c: W, effect: 'highlight', color2: dark(m, 0.3), lines: 1 }), k.S('slant', -8, 112, 116, 20, W), k.T(L('ඉරිදා උදේ 9.00', 'Sunday 9.00 a.m.'), 10, 116, 80, 7.4, { ...Y, al: 'center', c: m, lines: 1 }), k.T(T_.phone, 53, 134, 42, 4.6, { b: 1, al: 'right', c: dark(m, 0.4) }), k.T(T_.sir, 5, 134, 42, 4.6, { b: 1, c: W })] })],
}

// ---------------- stories ----------------
const story = {
  now: [L('ලියාපදිංචිය', 'Enrol now'), 'class', 'candy', 'register enrol photo', (k, [m, a, p]) => ({ bg: a, els: [
    k.C('scallop', 50, 118, 104, m), k.P('sir', 6, 72, 88, 96, { outline: 16, sh: 'soft', shDist: 10 }), k.T(L('ලියාපදිංචිය\nවිවෘතයි!', 'Enrolment\nis open!'), 7, 20, 86, 17, { ...G, al: 'center', c: m, lh: 1.08 }), k.S('round', 8, 140, 84, 24, W, { sh: 'soft', shDist: 14 }), ...k.stack(12, 140, 164, 76, [[L('11 ශ්‍රේණිය ගණිතය', 'Grade 11 Maths'), 6.6, { ...Y, al: 'center', c: m, lines: 1 }], [T_.phone, 5.4, { b: 1, al: 'center', c: dark(m, 0.5) }]], { at: 'middle', gap: 1 })] })],
  ask: [L('මගෙන් අහන්න', 'Ask me'), 'quote', 'violet', 'question ask story', (k, [m, a]) => ({ bg: dark(m, 0.25), els: [
    ...glowBg(k, tone(m, 0.3), a, '#ff6fa8'), k.T(L('තේරෙන්නේ නැති\nපාඩම මොකක්ද?', 'Which lesson\nis hard?'), 7, 38, 86, 11.5, { ...Y, al: 'center', c: W, lh: 1.25 }), k.S('round', 9, 76, 82, 42, W, { sh: 'soft', shDist: 12 }), k.S('round', 9, 76, 82, 13, dark(m, 0.2)), k.T(L('මගෙන් අහන්න', 'Ask me anything'), 12, 79.4, 76, 5, { b: 1, al: 'center', c: W }), k.T(L('මෙතන ලියන්න…', 'Type here…'), 14, 98, 72, 5.4, { al: 'center', c: '#8b90a8' }), k.T('⬇', 40, 126, 20, 12, { al: 'center', c: W })] })],
  minimal: [L('සරල වදන', 'Quiet quote'), 'quote', 'graphite', 'quote minimal', (k, [m, a, p]) => ({ bg: p, els: [
    k.S('arch', 14, 30, 72, 92, a), k.P('desk', 18, 35, 64, 87, { mask: 'arch', look: 'film', fx: 24 }), ...k.stack(12, 126, 160, 76, [[L('පොඩි පියවරක් වුණත් හැම දාම තියන්න.', 'Small steps, every single day.'), 7.6, { ...A, al: 'center', c: m, lines: 3, lh: 1.3 }], [T_.sir, 4, { al: 'center', c: m, gap: 3 }]], { at: 'middle' })] })],
  tonight: [L('අද රෑ', 'Tonight'), 'class', 'midnight', 'live zoom tonight', (k, [m, a]) => ({ bg: m, els: [
    k.S('grid', 0, 0, 100, 178, tone(m, 0.09)), k.C('circle', 50, 118, 130, a, { fill2: a + '00', gdir: 'radial', opacity: 80 }), k.P('miss', 4, 78, 92, 100, { soft: 'bottom', softAmt: 20 }), ...k.pill('● LIVE', 32, 20, 36, 11, '#e5283c', W), k.T(L('අද රෑ 8.00', 'Tonight 8.00'), 5, 36, 90, 20, { ...ST, al: 'center', c: W, lines: 1 }), k.T(L('ජීව විද්‍යාව\nපුනරීක්ෂණය', 'Biology\nrevision'), 8, 60, 84, 9, { ...Y, al: 'center', c: a, lh: 1.2 }), ...k.pill(L('Zoom link එක bio එකේ', 'Zoom link in bio'), 16, 156, 68, 12, W, m, { lines: 1 })] })],
  days: [L('තව දින 7යි', '7 days left'), 'exam', 'lime', 'countdown exam', (k, [m, a, p]) => ({ bg: m, els: [
    k.S('dotgrid', 0, 0, 100, 178, tone(m, 0.14)), k.C('blob', 50, 84, 92, a), k.T('7', 10, 38, 80, 86, { ...ST, al: 'center', c: m, lh: 1 }), k.T(L('විභාගයට තව දින', 'Days to the exam'), 6, 20, 88, 9, { ...G, al: 'center', c: a, lines: 1 }), k.S('round', 10, 138, 80, 22, a), ...k.stack(14, 138, 160, 72, [[L('දැන් නවතින්න එපා!', 'Do not stop now!'), 7.4, { ...Y, al: 'center', c: m, lines: 2 }]], { at: 'middle' })] })],
}

// ---------------- business cards, front and back ----------------
const cardText = (k, c, x, w, y, o = {}) => [['phone', T_.phone], ['pin', L('ප්‍රධාන වීදිය, ඔබේ නගරය', 'Main Street, your town')], ['globe', 'www.example.com']].flatMap(([i, t], n) => [k.I(i, x + 2, y + n * 6.4 + 2, 4, o.icon || c), k.T(t, x + 6.5, y + n * 6.4 - 0.4, w - 6.5, 3.3, { c, lines: 1 })])
const card = {
  bold: [L('තද පාට card', 'Bold card'), 'brand', 'cobalt', 'business card', (k, [m, a, p]) => [{ bg: m, els: [k.C('circle', 92, 6, 46, a), k.C('ring', 8, 56, 40, tone(m, 0.18)), k.T(T_.sir, 7, 16, 66, 9, { ...G, c: W, lines: 1 }), k.T(L('ගණිත ගුරුවරයා', 'Mathematics teacher'), 7, 27, 60, 4.2, { b: 1, c: a }), k.T(T_.place, 7, 45, 60, 3.6, { c: W })] }, { bg: p, els: [k.S('rect', 0, 0, 5, 58, m), k.C('scallop', 78, 28, 30, a), k.I('calc', 78, 28, 15, m), ...cardText(k, dark(m, 0.4), 12, 50, 19, { icon: m })] }]],
  photo: [L('Photo card', 'Photo card'), 'brand', 'noir', 'business card photo', (k, [m, a, p]) => [{ bg: p, els: [k.S('rect', 60, 0, 40, 58, a), k.P('sir', 58, 8, 44, 50, { outline: 10 }), k.T(T_.sir, 7, 9, 50, 7.4, { ...Y, c: m, lines: 1 }), k.T(L('විද්‍යා උපදේශක', 'Science tutor'), 7, 19, 48, 3.8, { b: 1, c: a }), k.S('rect', 7, 26, 10, 0.6, m), ...cardText(k, m, 7, 50, 32, { icon: a })] }, { bg: m, els: [k.S('dotgrid', 0, 0, 100, 58, tone(m, 0.13)), k.T(T_.place, 8, 22, 84, 10, { ...G, al: 'center', c: W, lines: 1 })] }]],
  elegant: [L('රන් card', 'Gold card'), 'brand', 'graphite', 'business card gold elegant', (k, [m, a]) => [{ bg: m, els: [k.S('rect', 3, 3, 94, 51.1, 'none', { stroke: a, sw: 0.3 }), k.I('cap', 50, 15, 12, a), k.T(T_.sir, 10, 24, 80, 8, { ...A, al: 'center', c: a, lines: 1 }), k.S('rect', 44, 36, 12, 0.3, a), k.T(L('B.Sc., ගුරු උපදේශක', 'B.Sc., Teacher'), 15, 39.5, 70, 3.6, { al: 'center', c: W })] }, { bg: a, els: [k.S('rect', 3, 3, 94, 51.1, 'none', { stroke: m, sw: 0.3 }), ...cardText(k, m, 25, 56, 19)] }]],
  play: [L('සෙල්ලක්කාර card', 'Playful card'), 'brand', 'sky2', 'business card kids primary', (k, [m, a, p]) => [{ bg: p, els: [k.C('flower', 10, 8, 26, a), k.C('circle', 10, 8, 8, '#ffd84d'), k.C('blob', 92, 50, 38, m), k.C('star', 88, 12, 12, '#ffd84d', { rot: 12 }), k.S('squiggle', 8, 47, 26, 3.4, m), k.T(L('පුංචි පාසල', 'Little School'), 10, 18, 80, 11.5, { ...G, al: 'center', c: m, lines: 1 }), k.T(L('පෙර පාසල සහ 1 – 5 ශ්‍රේණි', 'Preschool and grades 1 – 5'), 14, 33, 72, 3.8, { b: 1, al: 'center', c: dark(m, 0.4), lines: 1 })] }, { bg: m, els: [k.C('rainbow', 82, 40, 34, a, { h: 20 }), ...cardText(k, W, 9, 56, 19, { icon: a })] }]],
  mesh: ['Gradient card', 'brand', 'violet', 'business card gradient modern', (k, [m, a]) => [{ bg: dark(m, 0.3), els: [k.C('circle', 90, 6, 90, a, { fill2: a + '00', gdir: 'radial' }), k.C('circle', 6, 60, 80, '#ff6fa8', { fill2: '#ff6fa800', gdir: 'radial' }), k.T(T_.sir, 8, 34, 70, 7.6, { ...Y, c: W, lines: 1 }), k.T(L('Online පන්ති • ගණිතය', 'Online classes • Maths'), 8, 44.5, 70, 3.8, { c: W }), k.I('book', 14, 13, 11, W)] }, { bg: '#ffffff', els: [k.S('rect', 0, 0, 100, 4, m, { fill2: a, gdir: 'right' }), ...cardText(k, dark(m, 0.3), 10, 66, 20, { icon: m })] }]],
}

// ---------------- logos ----------------
const logo = {
  badge: [L('රවුම් ලාංඡනය', 'Round badge'), 'brand', 'cobalt', 'logo circle school', (k, [m, a, p]) => ({ bg: '#ffffff', els: [k.C('scallop', 50, 50, 88, m), k.C('circle', 50, 50, 70, 'none', { stroke: a, sw: 0.8 }), k.I('book', 50, 36, 26, a), k.T(L('නුවණ', 'Nuwana'), 18, 49, 64, 15, { ...G, al: 'center', c: W, lines: 1 }), k.T(L('අධ්‍යාපන ආයතනය', 'Institute'), 22, 67, 56, 5, { b: 1, al: 'center', c: a, lines: 1 })] })],
  crest: [L('පලිහ ලාංඡනය', 'Shield crest'), 'brand', 'wine', 'logo shield college', (k, [m, a, p]) => ({ bg: '#ffffff', els: [k.S('shield', 24, 6, 52, 58, m), k.S('shield', 27, 9.5, 46, 51, 'none', { stroke: a, sw: 0.7 }), k.I('cap', 50, 25, 22, a), k.S('rect', 34, 38, 32, 0.6, a), k.T('1998', 34, 40, 32, 8, { ...A, al: 'center', c: W }), k.T(L('විද්‍යා නිකේතනය', 'Vidya College'), 6, 69, 88, 11.5, { ...A, al: 'center', c: m, lines: 1 }), k.T(L('දැනුම • විනය • ජය', 'Knowledge • Discipline • Success'), 12, 85, 76, 4.4, { al: 'center', c: dark(m, 0.2), lines: 1 })] })],
  stack: [L('පොත් ලාංඡනය', 'Book mark'), 'brand', 'tangerine', 'logo modern minimal', (k, [m, a, p]) => ({ bg: '#ffffff', els: [k.S('round', 27, 14, 46, 12, m), k.S('round', 33, 28, 46, 12, a), k.S('round', 21, 42, 46, 12, dark(m, 0.55)), k.T(L('පොත් ගුල', 'Pothgula'), 6, 61, 88, 16, { ...ST, al: 'center', c: dark(m, 0.55), lines: 1 }), k.T(L('පන්ති • පොත් • ප්‍රශ්න පත්‍ර', 'Classes • Books • Papers'), 10, 81, 80, 4.6, { al: 'center', c: m, lines: 1 })] })],
  atom: [L('විද්‍යා ලාංඡනය', 'Atom mark'), 'brand', 'ocean', 'logo science physics', (k, [m, a, p]) => ({ bg: m, els: [k.C('circle', 50, 36, 48, tone(m, 0.1)), k.I('atom', 50, 36, 42, a), k.T(L('විද්‍යා Lab', 'Science Lab'), 6, 64, 88, 14, { ...Y, al: 'center', c: W, lines: 1 }), k.T(T_.sir, 14, 82, 72, 5, { al: 'center', c: a, lines: 1 })] })],
  spark: [L('අදහස් ලාංඡනය', 'Idea mark'), 'brand', 'lilac', 'logo bulb creative', (k, [m, a, p]) => ({ bg: '#ffffff', els: [k.C('blob2', 50, 38, 54, a), k.I('bulb', 50, 38, 36, m), k.C('spark', 77, 16, 12, m), k.T(L('හිතන්න', 'Hithanna'), 6, 67, 88, 16, { ...G, al: 'center', c: m, lines: 1 }), k.T('LEARNING HUB', 14, 85, 72, 4.6, { f: 'figtree', b: 1, al: 'center', c: dark(m, 0.4), lines: 1 })] })],
  mono: [L('අකුරු ලාංඡනය', 'Monogram'), 'brand', 'noir', 'logo letter monogram', (k, [m, a, p]) => ({ bg: p, els: [k.S('round', 26, 12, 48, 48, m, { sh: 'hard', shColor: a, shDist: 60 }), k.T(L('ග', 'G'), 26, 14, 48, 36, { ...ST, al: 'center', c: a, lh: 1.15 }), k.T(L('ගණිත සර්', 'Ganitha Sir'), 6, 69, 88, 13, { ...G, al: 'center', c: m, lines: 1 }), k.T(L('6 – 11 ශ්‍රේණි', 'Grades 6 – 11'), 14, 85, 72, 5, { b: 1, al: 'center', c: a })] })],
  leaf: [L('පත්‍ර ලාංඡනය', 'Leaf mark'), 'brand', 'forest', 'logo nature preschool', (k, [m, a, p]) => ({ bg: p, els: [k.C('leaf', 38, 36, 34, m), k.C('leaf', 64, 40, 28, a, { rot: 270 }), k.S('round', 49, 42, 2, 18, m), k.T(L('පැළ පෙර පාසල', 'Sprout Preschool'), 5, 67, 90, 12, { ...G, al: 'center', c: m, lines: 1 }), k.T(L('ආදරෙන් හැදෙන තැන', 'Growing with love'), 12, 83, 76, 5, { al: 'center', c: m, lines: 1 })] })],
}

// ---------------- wide: thumbnails ----------------
const thumb = {
  shock: [L('බලන්නම ඕන', 'Must watch'), 'class', 'noir', 'youtube lesson photo', (k, [m, a]) => ({ bg: a, els: [k.C('rays', 72, 30, 150, mix(a, m, 0.14)), k.P('sir', 54, 3, 48, 54, { outline: 34, sh: 'soft', shDist: 14 }), k.T(L('මේ වැරැද්ද\nකරන්න එපා!', 'Do not make\nthis mistake!'), 4, 6, 60, 12.5, { ...G, c: W, effect: 'outline', color2: m, lh: 1.15 }), k.S('slant', 3, 41, 50, 11, m), ...k.stack(8, 41, 52, 40, [[L('O/L ගණිතය 2026', 'O/L Maths 2026'), 5, { b: 1, al: 'center', c: a, lines: 1 }]], { at: 'middle' })] })],
  paperday: [L('පත්‍ර සාකච්ඡාව', 'Paper class'), 'exam', 'cobalt', 'youtube paper discussion', (k, [m, a, p]) => ({ bg: m, els: [k.S('grid', 0, 0, 100, 57, tone(m, 0.12)), k.S('page', 62, 6, 30, 42, W, { rot: 8, sh: 'soft', shDist: 20 }), k.S('lines', 66, 18, 21, 24, '#aeb8d6', { rot: 8 }), k.T('A+', 70, 9, 18, 9, { ...Y, c: '#e23b3b', rot: 8 }), k.I('pencil', 62, 44, 18, a), k.T('2025', 5, 6, 40, 11, { ...ST, c: a, lh: 1 }), k.T(L('පසුගිය පත්‍රය\nසම්පූර්ණයෙන්ම', 'Full past\npaper'), 5, 19, 58, 10.5, { ...G, c: W, lh: 1.12 }), ...k.pill(L('I කොටස', 'Part I'), 5, 45, 22, 7.6, a, dark(m))] })],
  steps: [L('පියවරෙන් පියවර', 'Step by step'), 'subject', 'mint', 'youtube how to', (k, [m, a, p]) => ({ bg: p, els: [k.S('rect', 0, 0, 38, 57, m), k.T('03', 2, 8, 34, 26, { ...ST, al: 'center', c: a, lh: 1 }), k.T(L('පාඩම', 'Lesson'), 4, 37, 30, 6, { b: 1, al: 'center', c: W }), ...k.stack(43, 6, 40, 53, [[L('සමීකරණ විසඳීම', 'Solving equations'), 12, { ...Y, c: m, lines: 2 }]], { at: 'middle' }), k.T('2x + 7 = 15', 43, 42, 53, 6.5, { f: 'dmserif', c: dark(m, 0.4) })] })],
}
const banner = {
  page: [L('පිටුවේ cover එක', 'Page cover'), 'brand', 'lilac', 'facebook cover photo', (k, [m, a, p]) => ({ bg: { type: 'grad', color: m, color2: mix(m, '#ff6fa8', 0.6), dir: 'diag' }, els: [k.C('ring', 96, 50, 60, a, { opacity: 40 }), k.C('circle', 74, 30, 44, a), k.P('miss', 54, 6, 42, 50, { outline: 8 }), ...k.stack(6, 6, 50, 48, [[T_.place, 4, { b: 1, c: a }], [L('තේරෙන විදිහට ඉගෙන ගමු', 'Lessons\nthat stay'), 10, { ...Y, c: W, lines: 3 }], [T_.phone, 4.6, { b: 1, c: W, gap: 3 }]], { at: 'middle', gap: 2 })] })],
}

// ---------------- presentations with several slides ----------------
const deck = {
  clean: [L('පාඩම් slides', 'Lesson deck'), 'subject', 'sky2', 'presentation lesson slides', (k, [m, a, p]) => {
    const head = (t, n) => [k.S('rect', 0, 0, 1.6, 57, m), k.T(t, 6, 4.5, 78, 5.6, { ...Y, c: m, lines: 1 }), k.T(String(n), 88, 5, 7, 3.4, { al: 'right', c: m })]
    return [
      { bg: m, els: [k.C('circle', 88, 50, 70, tone(m, 0.14)), k.C('circle', 88, 50, 46, a), k.I('leaf', 85, 46, 22, m), k.T(L('8 වන පාඩම', 'Lesson 8'), 7, 12, 40, 3.4, { b: 1, c: a }), k.T(L('ප්‍රභාසංස්ලේෂණය', 'Photosynthesis'), 7, 19, 62, 10, { ...Y, c: W, lines: 2 }), k.T(T_.sir, 7, 47, 50, 3, { c: W })] },
      { bg: p, els: [...head(L('අද ඉගෙන ගන්නේ', 'Today we learn'), 2), ...[L('ශාක ආහාර හදන හැටි', 'How plants make food'), L('අවශ්‍ය සාධක හතර', 'The four things needed'), L('පරීක්ෂණයක් කරමු', 'Let us do an experiment')].flatMap((t, i) => [k.S('round', 6, 16 + i * 12.6, 88, 10.6, W), k.C('circle', 12.5, 21.3 + i * 12.6, 6.6, i === 1 ? a : m), k.T(String(i + 1), 9.2, 18.9 + i * 12.6, 6.6, 3.4, { b: 1, al: 'center', c: i === 1 ? dark(m) : W }), k.T(t, 19, 18.7 + i * 12.6, 72, 3.6, { b: 1, c: '#25304a' })])] },
      { bg: p, els: [...head(L('පින්තූරයක් සහ විස්තරය', 'Picture and notes'), 3), k.P('desk', 6, 15, 42, 36, { mask: 'round' }), ...k.stack(53, 15, 51, 41, [[L('ප්‍රධාන අදහස', 'Main idea'), 4.4, { ...Y, c: m }], [L('මෙතන කෙටි විස්තරයක් ලියන්න. එක slide එකකට එක අදහසක් හොඳටම ඇති.', 'Write a short note here. One idea on each slide is enough.'), 3, { c: '#25304a', lines: 6, lh: 1.6 }]], { at: 'middle', gap: 2 })] },
      { bg: p, els: [...head(L('සසඳමු', 'Compare'), 4), ...[[L('දිවා කාලයේ', 'By day'), m, W], [L('රාත්‍රියේ', 'By night'), a, dark(m)]].flatMap(([t, c, o], i) => [k.S('round', 6 + i * 45, 15, 43, 36, W), k.S('round', 6 + i * 45, 15, 43, 9, c), k.T(t, 8 + i * 45, 17, 39, 3.6, { b: 1, al: 'center', c: o }), k.T(L('• කරුණක්\n• කරුණක්\n• කරුණක්', '• Point\n• Point\n• Point'), 10 + i * 45, 28, 35, 3.2, { c: '#25304a', lh: 1.8 })])] },
      { bg: a, els: [k.C('rays', 50, 28, 150, mix(a, m, 0.1)), k.T(L('ප්‍රශ්න තියෙනවද?', 'Any questions?'), 8, 17, 84, 11, { ...G, al: 'center', c: m, lines: 1 }), k.T(L('ගෙදර වැඩ: 45 පිටුව, 1 – 5 ප්‍රශ්න', 'Homework: page 45, questions 1 – 5'), 12, 34, 76, 3.8, { b: 1, al: 'center', c: dark(m) })] },
    ]
  }],
  night: [L('නවීන slides', 'Modern deck'), 'class', 'violet', 'presentation dark gradient seminar', (k, [m, a]) => {
    const back = [k.C('circle', 92, 4, 80, a, { fill2: a + '00', gdir: 'radial', opacity: 80 }), k.C('circle', 4, 58, 80, '#ff6fa8', { fill2: '#ff6fa800', gdir: 'radial', opacity: 75 })]
    return [
      { bg: dark(m, 0.5), els: [...back, k.T(L('උසස් පෙළට\nසූදානම් වෙමු', 'Getting ready\nfor A/L'), 7, 12, 80, 12, { ...Y, c: W, lh: 1.2 }), k.T(T_.sir + '  •  2027', 7, 47, 60, 3.2, { c: W })] },
      { bg: dark(m, 0.5), els: [...back, k.T('72%', 6, 9, 60, 26, { ...ST, c: a, lh: 1 }), k.T(L('සිසුන් පසුගිය පත්‍ර කරලා ලකුණු වැඩි කරගත්තා. (ඔබේ සංඛ්‍යාව මෙතන දාන්න)', 'of students improved with past papers. (Put your own figure here)'), 7, 38, 60, 3.4, { c: W, lines: 3 })] },
      { bg: dark(m, 0.5), els: [...back, k.T(L('සැලැස්ම', 'The plan'), 7, 5, 60, 6.5, { ...Y, c: W }), ...[L('සිද්ධාන්ත', 'Theory'), L('ප්‍රශ්න', 'Questions'), L('පත්‍ර', 'Papers')].flatMap((t, i) => [k.S('round', 7 + i * 29.5, 18, 27, 31, '#ffffff', { opacity: 18 }), k.T('0' + (i + 1), 10 + i * 29.5, 20.5, 20, 7, { ...ST, c: a, lh: 1 }), k.T(t, 10 + i * 29.5, 31, 22, 4, { b: 1, c: W, lines: 1 }), k.T(L('විස්තරය ලියන්න', 'Add a detail'), 10 + i * 29.5, 38.5, 22, 2.7, { c: W, lines: 2 })])] },
      { bg: dark(m, 0.5), els: [...back, k.T(L('ස්තූතියි!', 'Thank you!'), 8, 17, 84, 15, { ...Y, al: 'center', c: W, lines: 1 }), k.T(T_.phone, 20, 38, 60, 4.4, { b: 1, al: 'center', c: a })] },
    ]
  }],
}

// ---------------- certificates ----------------
const cert = {
  geo: [L('වර්ණවත් සහතිකය', 'Colour certificate'), 'award', 'candy', 'certificate kids colourful', (k, [m, a, p]) => ({ bg: '#ffffff', els: [
    k.C('quarter', 10, 60.7, 20, m), k.C('circle', 0, 0, 34, a), k.C('circle', 100, 70.7, 40, m), k.C('ring', 100, 4, 28, a), k.C('flower', 90, 56, 12, '#ffd84d'), k.C('scallop', 50, 14, 15, m), k.I('trophy', 50, 14, 9, W), k.T(L('ජයග්‍රාහී සහතිකය', 'Certificate of achievement'), 12, 22.5, 76, 7.4, { ...G, al: 'center', c: m, lines: 1 }), k.T(L('මෙම සහතිකය පිරිනමන්නේ', 'This certificate is given to'), 20, 33, 60, 2.6, { al: 'center', c: '#33384d' }), k.T(L('සිසුවාගේ නම', 'Student name'), 16, 37, 68, 7, { ...A, al: 'center', c: dark(m, 0.3), lines: 1 }), k.S('dash', 26, 47.4, 48, 0.3, m), k.T(L('චිත්‍ර තරගයෙන් ප්‍රථම ස්ථානය ලබා ගැනීම වෙනුවෙනි.', 'for winning first place in the art competition.'), 20, 50, 60, 2.6, { al: 'center', c: '#33384d', lines: 2 }), k.S('rect', 24, 62, 20, 0.2, m), k.T(L('දිනය', 'Date'), 24, 62.6, 20, 2.3, { al: 'center' }), k.S('rect', 56, 62, 20, 0.2, m), k.T(L('ගුරුවරයා', 'Teacher'), 56, 62.6, 20, 2.3, { al: 'center' })] })],
  royal: [L('රාජකීය සහතිකය', 'Royal certificate'), 'award', 'jade', 'certificate gold formal', (k, [m, a, p]) => ({ bg: p, els: [
    k.S('rect', 0, 0, 100, 13, m), k.S('hill', -6, 6, 112, 14, m), k.S('rect', 2.4, 2.4, 95.2, 65.9, 'none', { stroke: a, sw: 0.35 }), k.T(L('ප්‍රශංසා සහතිකය', 'Certificate of merit'), 14, 4.4, 72, 7.4, { ...A, al: 'center', c: a, lines: 1 }), k.T(L('ගෞරවයෙන් පිරිනමනු ලබන්නේ', 'Proudly presented to'), 20, 24, 60, 2.6, { al: 'center', c: m }), k.T(L('සිසුවාගේ නම', 'Student name'), 14, 28.4, 72, 8.4, { ...A, al: 'center', c: m, lines: 1 }), k.S('rect', 30, 40, 40, 0.25, a), k.T(L('වසර පුරා පෙන්වූ කැපවීම සහ විශිෂ්ට ප්‍රතිඵල වෙනුවෙනි.', 'for commitment and excellent results throughout the year.'), 20, 42.4, 60, 2.7, { al: 'center', c: '#33403c', lines: 2 }), k.C('burst', 50, 58, 12, a), k.C('circle', 50, 58, 8.4, m), k.I('cap', 50, 58, 5.4, a), k.S('rect', 13, 60, 20, 0.2, m), k.T(L('දිනය', 'Date'), 13, 60.8, 20, 2.3, { al: 'center', c: m }), k.S('rect', 67, 60, 20, 0.2, m), k.T(L('විදුහල්පති', 'Principal'), 67, 60.8, 20, 2.3, { al: 'center', c: m })] })],
}

// Photo designs first, then the painted ones, then the drawn ones.
const both = (name, set) => ({ ...real[name], ...painted[name], ...set })
export const GROUPS = { post: both('post', post), flyer: both('flyer', flyer), cover: real.cover, story: both('story', story), card, logo, thumb: both('thumb', thumb), banner: both('banner', banner), slides: both('slides', deck), cert: both('cert', cert) }
export const TOPICS = { class: L('පන්ති දැන්වීම්', 'Class adverts'), exam: L('විභාග', 'Exams'), time: L('කාලසටහන්', 'Timetables'), result: L('ප්‍රතිඵල', 'Results'), event: L('උත්සව සහ ආරාධනා', 'Events'), quote: L('වදන්', 'Quotes'), notice: L('දැනුම්දීම්', 'Notices'), kids: L('පොඩි අයට', 'For kids'), subject: L('පාඩම්', 'Lessons'), award: L('සහතික', 'Certificates'), brand: L('Logo සහ cards', 'Logos and cards') }

export function build(fn, color, w, h, el, uid) {
  const out = fn(tools(w, h, el), COLORS[color])
  const pages = (Array.isArray(out) ? out : [out]).map(({ bg, els }) => ({ id: uid(), bg: typeof bg === 'string' ? { type: 'color', color: bg } : bg, els }))
  const names = new Set(pages.flatMap((p) => [p.bg.asset, ...p.els.map((e) => e.asset)]).filter(Boolean))
  return { v: 1, w, h, assets: Object.fromEntries([...names].map((n) => [n, SAMPLES[n] || photoUrl(n) || sceneAsset(n, COLORS[color])])), pages }
}
