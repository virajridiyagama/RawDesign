// Designs on the painted backgrounds of scenes.js. Same shape as the sets in gallery.js:
// key: [name, topic, colours, words to search by, (kit, colours) => page]
import { lang } from '../i18n.js'
import { mix } from '../canvas.js'

const L = (si, en) => (lang === 'en' ? en : si)
const W = '#ffffff'
const dark = (c, t = 0.45) => mix(c, '#000000', t)
const G = { f: 'gemunu', b: 1 }; const Y = { f: 'yaldevi', b: 1 }; const A = { f: 'abhaya', b: 1 }; const ST = { f: 'stick', b: 1 }
const on = (asset) => ({ type: 'image', asset })
const PHONE = '07X XXX XXXX'; const SIR = L('ගුරුවරයාගේ නම', "Teacher's name"); const PLACE = L('ඔබේ ආයතනය', 'Your institute')
const soft = { sh: 'soft', shDist: 20, shSize: 45 }
const call = (k, y, c, ic, size = 5) => [k.I('phone', 9 + size / 2, y + size * 0.75, size * 1.2, ic), k.T(PHONE, 12 + size, y, 46, size, { b: 1, c })]
// The row of facts many of these end with.
const facts = (k, y, list, c, ic) => list.flatMap(([icon, text], i) => [k.I(icon, 11.5, y + 2.6 + i * 8, 5.4, ic), k.T(text, 17.5, y + i * 8, 66, 4.5, { b: 1, c, lines: 1 })])
const WHEN = [['calendar', L('සෙනසුරාදා', 'Every Saturday')], ['clock', L('පෙ.ව. 8.00 – 10.30', '8.00 – 10.30 a.m.')], ['pin', L('නගර ශාලාව අසල', 'Near the town hall')]]

export const post = {
  galaxy: [L('අභ්‍යවකාශය', 'Galaxy'), 'subject', 'violet', 'space planet science physics realistic colourful new', (k) => ({ bg: on('space'), els: [
    k.T(L('විද්‍යාව', 'Science'), 7, 9, 80, 22, { ...ST, c: W, lh: 1.05, effect: 'shadow', color2: '#000000' }), k.T(L('විශ්වය තරම් පුළුල්,\nඔබට තේරෙන තරම් සරල.', 'As wide as the universe,\nas simple as it should be.'), 7.5, 35, 56, 5, { c: W, b: 1 }),
    ...k.pill(L('10 – 11 ශ්‍රේණි', 'Grades 10 – 11'), 7, 54, 36, 9, W, '#1a1440'), ...call(k, 87, W, W)] })],
  gloss: [L('3D බෝල', '3D glossy'), 'class', 'candy', '3d balls glossy modern colourful new', (k, [m, a]) => ({ bg: on('orbs'), els: [
    k.S('round', 12, 15, 76, 62, W, { opacity: 22 }), k.S('round', 12, 15, 76, 62, 'none', { stroke: W, sw: 0.3, opacity: 75 }), ...k.pill(L('නව පන්ති', 'New class'), 30, 20, 40, 8.5, a, dark(m, 0.55)),
    ...k.stack(16, 31, 73, 68, [[L('ගණිතය', 'Maths'), 19, { ...G, al: 'center', c: W, lines: 1, effect: 'shadow', color2: dark(m, 0.5) }], [L('11 ශ්‍රේණිය • සිංහල මාධ්‍ය', 'Grade 11 • English medium'), 4.8, { b: 1, al: 'center', c: W, lines: 1 }], [L('ජනවාරි 12 සිට', 'From 12 January'), 6, { ...Y, al: 'center', c: W, lines: 1 }]], { at: 'middle' }), ...call(k, 87, W, W)] })],
  sunrise: [L('අලුත් උදෑසනක්', 'New morning'), 'quote', 'tangerine', 'mountain sunrise quote motivation nature realistic new', (k, [m]) => ({ bg: on('peaks'), els: [
    k.T(L('කන්ද උස වුණත්\nපියවර එකින් එක.', 'The mountain is high.\nTake it step by step.'), 8, 10, 84, 10.5, { ...A, al: 'center', c: dark(m, 0.65), lh: 1.2 }), k.S('rect', 44, 41, 12, 0.5, dark(m, 0.65)), k.T(SIR, 20, 88, 60, 4.6, { b: 1, al: 'center', c: W })] })],
  chalk: [L('කළු ලෑල්ල', 'Chalkboard'), 'class', 'mint', 'blackboard chalk school realistic new', (k, [, a]) => ({ bg: on('board'), els: [
    k.T(L('ආයෙත්\nපාසලට!', 'Back to\nschool!'), 12, 20, 76, 19, { ...G, al: 'center', c: '#fbfdf5', lh: 1.05 }), k.S('squiggle', 30, 61, 40, 3.4, a), k.T(L('2027 පළමු වාරයේ පන්ති ආරම්භය', 'First term classes 2027'), 14, 67, 72, 5.4, { b: 1, al: 'center', c: a, lines: 2 }), k.T(PHONE, 25, 84, 50, 5.6, { ...Y, al: 'center', c: '#fbfdf5' })] })],
  studytable: [L('පොත් මේසය', 'Study table'), 'exam', 'sky2', 'books desk pencils apple realistic study new', (k, [m, a]) => ({ bg: on('study'), els: [
    k.T(L('අද පාඩම් කළා ද?', 'Have you studied today?'), 7, 8, 86, 14, { ...G, c: dark(m, 0.35), lines: 2, lh: 1.08 }), k.T(L('දවසට විනාඩි 30ක් ඇති.', 'Thirty minutes a day is enough.'), 7.5, 40, 56, 4.4, { b: 1, c: dark(m, 0.5), lines: 2 }), ...k.pill(SIR, 7, 55.5, 42, 7.5, dark(m, 0.3), W)] })],
  watercolour: [L('දිය සායම්', 'Watercolour'), 'subject', 'rose', 'watercolor paint art splash colourful new', (k, [m]) => ({ bg: on('splash'), els: [
    k.T(L('චිත්‍ර පන්තිය', 'Art class'), 8, 33, 84, 15, { ...A, al: 'center', c: dark(m, 0.35), lines: 1 }), k.T(L('පාටින් හිතමු, පාටින් කියමු', 'Think in colour, speak in colour'), 12, 52, 76, 5, { b: 1, al: 'center', c: '#3a3344', lines: 1 }), ...k.pill(PHONE, 30, 61, 40, 8, dark(m, 0.2), W)] })],
  party: [L('බැලුන්', 'Balloons'), 'event', 'cobalt', 'birthday balloons party congratulations new', (k, [m, a]) => ({ bg: on('balloons'), els: [
    k.T(L('සුබ\nඋපන්දිනයක්!', 'Happy\nbirthday!'), 8, 43, 84, 15, { ...G, al: 'center', c: W, lh: 1.08, effect: 'outline', color2: dark(m, 0.5) }), k.T(L('ආදරණීය සිසුවාට', 'To a wonderful student'), 15, 79, 70, 5.2, { b: 1, al: 'center', c: a }), k.T(PLACE, 20, 89, 60, 4.2, { al: 'center', c: W })] })],
  golden: [L('රන් එළි', 'Golden lights'), 'result', 'graphite', 'gold bokeh results awards luxury new', (k, [, a]) => ({ bg: on('lights'), els: [
    k.C('circle', 50, 42, 50, a, { fill2: mix(a, W, 0.6), gdir: 'diag', sh: 'glow', shColor: a, shSize: 60 }), k.P('miss', 27, 19, 46, 46, { mask: 'circle', fy: 6, zoom: 1.1 }), k.T(L('දිවයිනේ පළමුවැනියා', 'First in the island'), 6, 70, 88, 10.5, { ...A, al: 'center', c: mix(a, W, 0.45), lines: 1 }), k.T(L('සිසුවාගේ නම • 2026', "Student's name • 2026"), 15, 84, 70, 5, { b: 1, al: 'center', c: W, lines: 1 })] })],
}

export const flyer = {
  seaside: [L('හිරු බැස යන මුහුද', 'Sunset sea'), 'event', 'rust', 'sea sunset trip camp realistic new', (k, [m]) => ({ bg: on('sea'), els: [
    k.T(L('අධ්‍යාපන\nචාරිකාව', 'School\ntrip'), 8, 11, 84, 19, { ...ST, al: 'center', c: W, lh: 1.05, effect: 'shadow', color2: dark(m, 0.5) }), k.T(L('ගාල්ල • 2027 පෙබරවාරි 20', 'Galle • 20 February 2027'), 10, 56, 80, 5.2, { b: 1, al: 'center', c: W, lines: 1 }),
    k.S('round', 4, 92, 92, 36, W, { opacity: 92, ...soft }), ...facts(k, 98, [['clock', L('පෙ.ව. 5.30 පිටත් වේ', 'Leaving at 5.30 a.m.')], ['user', L('10 – 11 ශ්‍රේණි', 'Grades 10 – 11')], ['phone', PHONE]], dark(m, 0.4), m)] })],
  layers: [L('Paper cut', 'Paper cut'), 'class', 'lilac', 'paper layers waves modern colourful new', (k, [m, a]) => ({ bg: on('papercut'), els: [
    k.T(PLACE, 8, 9, 50, 4.6, { b: 1, c: dark(m, 0.3) }), k.T(L('ඉංග්‍රීසි\nකතා කරමු', "Let's speak\nEnglish"), 8, 17, 70, 14, { ...G, c: dark(m, 0.35), lh: 1.08 }), ...facts(k, 104, WHEN, W, a), ...k.pill(PHONE, 52, 128, 40, 8.5, a, dark(m, 0.5))] })],
  library: [L('පොත් මේසය', 'Study desk'), 'class', 'forest', 'books study desk realistic tuition new', (k, [m, a]) => ({ bg: on('study'), els: [
    k.T(L('නව පන්ති 2027', 'New classes 2027'), 8, 10, 60, 5.4, { b: 1, c: dark(m, 0.25) }), k.T(L('සිංහල\nසාහිත්‍යය', 'English\nliterature'), 8, 18, 84, 17, { ...ST, c: dark(m, 0.4), lh: 1.05 }), ...facts(k, 58, WHEN, dark(m, 0.5), dark(m, 0.1)), k.S('rect', 0, 130, 100, 12, dark(m, 0.5)), ...call(k, 133, W, a)] })],
  stars: [L('තාරකා විද්‍යා දිනය', 'Astronomy night'), 'event', 'midnight', 'space stars planet science event realistic new', (k) => ({ bg: on('space'), els: [
    k.T(L('තාරකා\nනරඹමු', 'Night of\nthe stars'), 8, 12, 84, 20, { ...ST, al: 'center', c: W, lh: 1.05 }), k.T(L('දුරේක්ෂ සහිත නිරීක්ෂණ රාත්‍රිය', 'An evening with telescopes'), 10, 58, 80, 5, { b: 1, al: 'center', c: '#dfe4ff', lines: 1 }), ...facts(k, 112, [['calendar', L('2027 මාර්තු 12', '12 March 2027')], ['pin', PLACE], ['phone', PHONE]], W, '#ffe08a')] })],
}

export const story = {
  silkstory: [L('Silk', 'Silk'), 'quote', 'wine', 'silk fabric elegant luxury quote new', (k, [, a]) => ({ bg: on('silk'), els: [
    k.S('rect', 8, 12, 84, 153.7, 'none', { stroke: mix(a, W, 0.3), sw: 0.4 }), ...k.stack(15, 30, 140, 70, [['“', 30, { ...A, al: 'center', c: mix(a, W, 0.35), lh: 0.8 }], [L('ඉගෙනීම කවදාවත් අපතේ යන්නේ නැහැ.', 'Learning is never wasted.'), 13, { ...A, al: 'center', c: W, lines: 5, lh: 1.25 }], [SIR, 5, { b: 1, al: 'center', c: mix(a, W, 0.35) }]], { at: 'middle', gap: 6 })] })],
  glossstory: [L('3D Live', '3D live'), 'class', 'ocean', '3d glossy live online zoom new', (k, [m, a]) => ({ bg: on('orbs'), els: [
    ...k.pill('● LIVE', 33, 26, 34, 10, '#ff3d5a', W), k.T(L('අද රෑ\n8.00ට', 'Tonight\nat 8.00'), 8, 42, 84, 23, { ...G, al: 'center', c: W, lh: 1.05, effect: 'shadow', color2: dark(m, 0.5) }), k.S('round', 12, 100, 76, 26, W, soft), ...k.stack(16, 101, 125, 68, [[L('පසුගිය පත්‍ර සාකච්ඡාව', 'Past paper discussion'), 6, { b: 1, al: 'center', c: dark(m, 0.4), lines: 2 }], [SIR, 4.6, { al: 'center', c: m }]], { at: 'middle' })] })],
  sunsetstory: [L('සුබ රාත්‍රියක්', 'Good evening'), 'quote', 'plum' , 'sunset sea evening wish realistic new', (k, [m]) => ({ bg: on('sea'), els: [
    k.T(L('සුබ\nසැන්දෑවක්', 'Good\nevening'), 8, 24, 84, 20, { ...A, al: 'center', c: W, lh: 1.1, effect: 'shadow', color2: dark(m, 0.5) }), k.T(L('හෙට පන්තියට හමුවෙමු', 'See you in class tomorrow'), 12, 148, 76, 5.6, { b: 1, al: 'center', c: W, lines: 2 })] })],
}

export const thumb = {
  cosmos: [L('අභ්‍යවකාශ පාඩම', 'Space lesson'), 'subject', 'violet', 'youtube space science realistic new', (k) => ({ bg: on('space'), els: [k.T(L('ග්‍රහලෝක\n8 ගැන', 'The 8\nplanets'), 5, 7, 66, 17, { ...ST, c: W, lh: 1.05, effect: 'outline', color2: '#000000' }), ...k.pill(L('10 ශ්‍රේණිය', 'Grade 10'), 5, 44, 30, 8, '#ffe08a', '#1a1440')] })],
  chalklesson: [L('ලෑල්ලේ පාඩම', 'Board lesson'), 'subject', 'mint', 'youtube chalkboard maths realistic new', (k, [, a]) => ({ bg: on('board'), els: [k.T(L('ත්‍රිකෝණමිතිය', 'Trigonometry'), 8, 12, 84, 15, { ...G, al: 'center', c: '#fbfdf5', lines: 1 }), k.T(L('මුල සිට සරලව', 'From the very start'), 15, 33, 70, 6, { b: 1, al: 'center', c: a })] })],
}

export const banner = {
  layered: [L('Paper cut cover', 'Paper cut cover'), 'brand', 'sky2', 'facebook cover paper layers colourful new', (k, [m]) => ({ bg: on('papercut'), els: [k.S('round', 5, 15, 52, 27, W, { opacity: 90, ...soft }), ...k.stack(9, 16, 41, 44, [[PLACE, 9, { ...G, c: dark(m, 0.3), lines: 1 }], [L('ගණිතය • විද්‍යාව • ඉංග්‍රීසි', 'Maths • Science • English'), 3.4, { b: 1, c: dark(m, 0.5), lines: 1 }], [PHONE, 4, { b: 1, c: m }]], { at: 'middle' })] })],
  festive: [L('රන් එළි cover', 'Golden cover'), 'brand', 'graphite', 'facebook cover gold lights luxury new', (k, [, a]) => ({ bg: on('lights'), els: [k.T(PLACE, 8, 14, 84, 13, { ...A, al: 'center', c: mix(a, W, 0.45), lines: 1 }), k.S('rect', 42, 33, 16, 0.3, a), k.T(L('2010 සිට විශ්වාසයෙන්', 'Trusted since 2010'), 20, 36, 60, 4, { al: 'center', c: W })] })],
}

export const cert = {
  marbled: [L('කිරිගරුඬ සහතිකය', 'Marble certificate'), 'award', 'graphite', 'certificate marble gold elegant luxury realistic new', (k, [m, a]) => ({ bg: on('marble'), els: [
    k.S('rect', 5, 5, 90, 60.7, W, { opacity: 78 }), k.S('rect', 6.5, 6.5, 87, 57.7, 'none', { stroke: dark(a, 0.15), sw: 0.3 }), k.I('trophy', 50, 14, 9, dark(a, 0.15)), k.T(L('දක්ෂතා සහතිකය', 'Certificate of excellence'), 12, 20, 76, 8, { ...A, al: 'center', c: dark(m, 0.3), lines: 1 }),
    k.T(L('මෙම සහතිකය පිරිනමන්නේ', 'This is presented to'), 20, 31.5, 60, 2.6, { al: 'center', c: dark(m, 0.2) }), k.T(L('සිසුවාගේ නම', "Student's name"), 15, 36, 70, 6.5, { ...Y, al: 'center', c: dark(a, 0.3), lines: 1 }), k.S('rect', 28, 46, 44, 0.2, dark(a, 0.15)),
    k.T(L('2027 වාර පරීක්ෂණයේ විශිෂ්ට දක්ෂතා සඳහා', 'for outstanding work in the 2027 term test'), 18, 48, 64, 2.7, { al: 'center', c: dark(m, 0.2), lines: 2 }), ...[[18, L('දිනය', 'Date')], [62, L('අත්සන', 'Signature')]].flatMap(([x, t]) => [k.S('rect', x, 57.5, 20, 0.15, dark(m, 0.2)), k.T(t, x, 58.3, 20, 2.3, { al: 'center', c: dark(m, 0.2) })])] })],
}
