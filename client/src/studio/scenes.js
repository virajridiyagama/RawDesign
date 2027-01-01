// Backgrounds drawn in code, in the colours of the design. Each is two or three thousand letters
// long, so a saved design stays small and no picture has to be fetched or stored.
import { mix } from '../canvas.js'

const svg = (body, defs = '') => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1700" viewBox="0 0 1200 1700" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`)
const dice = (n) => () => { n = (n * 1103515245 + 12345) & 0x7fffffff; return n / 0x7fffffff }
const lin = (id, stops, d = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${d}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`
const rad = (id, stops, d = 'cx=".5" cy=".5" r=".5"') => lin(id, stops, d).replaceAll('linearGradient', 'radialGradient')
const blur = (id, s) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${s}"/></filter>`
const full = (fill, more = '') => `<rect width="1200" height="1700" fill="${fill}" ${more}/>`
const dark = (c, t) => mix(c, '#000000', t)
const pale = (c, t) => mix(c, '#ffffff', t)
// Grain, so that wide gradients look printed and not computed.
const GRAIN = ['<rect width="1200" height="1700" filter="url(#gr)" opacity=".16"/>', '<filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .9 0"/></filter>']
const ball = (id, c) => rad(id, [[0, pale(c, 0.85)], [0.18, pale(c, 0.35)], [0.55, c], [0.88, dark(c, 0.45)], [1, dark(c, 0.25)]], 'cx=".36" cy=".3" r=".75"')
const orb = (id, x, y, r) => `<ellipse cx="${x + r * 0.14}" cy="${y + r * 1.02}" rx="${r * 0.8}" ry="${r * 0.2}" fill="#000" opacity=".3" filter="url(#b2)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/><ellipse cx="${x - r * 0.34}" cy="${y - r * 0.48}" rx="${r * 0.3}" ry="${r * 0.16}" fill="#fff" opacity=".75" filter="url(#b1)" transform="rotate(-32 ${x - r * 0.34} ${y - r * 0.48})"/>`
// A line of hills that looks grown, not drawn: big steps with smaller ones on top.
const ridge = (rnd, y, high, rough) => { const pts = []; const s = [rnd() * 6, rnd() * 6, rnd() * 6]; for (let x = 0; x <= 1200; x += 20) pts.push(`${x} ${Math.round(y - high * (0.5 * Math.sin(x / 260 + s[0]) + 0.28 * Math.sin(x / 97 + s[1]) + 0.14 * Math.sin(x / 41 + s[2])) - rnd() * rough)}`); return `M0 1700L${pts.join('L')}L1200 1700z` }

export const SCENES = {
  orbs([m, a]) {
    return svg(full('url(#g)') + full('url(#l)') + orb('o1', 1010, 1390, 250) + orb('o2', 130, 1540, 210) + orb('o3', 1090, 250, 130) + orb('o1', 90, 190, 90) + orb('o2', 700, 1600, 90) + GRAIN[0],
      lin('g', [[0, pale(m, 0.2)], [1, dark(m, 0.4)]], 'x1="0" y1="0" x2="1" y2="1"') + rad('l', [[0, '#ffffff', 0.35], [1, '#ffffff', 0]], 'cx=".3" cy=".25" r=".7"') + ball('o1', a) + ball('o2', mix(m, '#ff6fa8', 0.55)) + ball('o3', mix(a, '#ffffff', 0.25)) + blur('b1', 9) + blur('b2', 22) + GRAIN[1])
  },
  peaks([m, a]) {
    const rnd = dice(7); const sky = pale(a, 0.45); const cols = [0.72, 0.52, 0.33, 0.14, 0].map((t, i) => mix(dark(m, 0.1 + i * 0.1), sky, t))
    return svg(full('url(#g)') + '<circle cx="820" cy="640" r="420" fill="url(#s)"/><circle cx="820" cy="640" r="92" fill="#fffbe9"/>' + cols.map((c, i) => `<path d="${ridge(rnd, 860 + i * 165, 210 - i * 22, 9 + i * 3)}" fill="url(#h${i})"/>`).join('') + GRAIN[0],
      lin('g', [[0, mix(m, '#7fb2ff', 0.35)], [0.3, mix(a, '#ff9a8b', 0.5)], [0.55, sky]]) + rad('s', [[0, '#fff3c9', 0.95], [0.4, '#ffe2a0', 0.4], [1, '#ffe2a0', 0]]) + cols.map((c, i) => lin('h' + i, [[0, c], [0.5, mix(c, sky, 0.5 - i * 0.09)]])).join('') + GRAIN[1])
  },
  // A sheet that was crumpled and smoothed out again.
  crumple([m]) {
    return svg(full('#fff') + '<rect width="1200" height="1700" filter="url(#c)"/>' + full('url(#l)'), `<filter id="c" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0035 .0045" numOctaves="6" seed="14"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0"/><feDiffuseLighting surfaceScale="34" diffuseConstant="1.12" lighting-color="${pale(m, 0.94)}"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting></filter>` + lin('l', [[0, '#fff', 0.25], [1, '#000', 0.07]]))
  },
  space([m, a]) {
    const rnd = dice(23); const stars = Array.from({ length: 150 }, () => `<circle cx="${Math.round(rnd() * 1200)}" cy="${Math.round(rnd() * 1700)}" r="${(0.7 + rnd() ** 4 * 4).toFixed(1)}" opacity="${(0.4 + rnd() * 0.6).toFixed(1)}"/>`).join('')
    return svg(full('#070819') + '<rect width="1200" height="1700" filter="url(#n)" opacity=".85"/>' + full('url(#v)') + `<g fill="#fff">${stars}</g><g transform="rotate(-18 860 1260)"><path d="M420 1260a440 92 0 0 1 880 0" fill="none" stroke="url(#r)" stroke-width="46" opacity=".8"/></g><circle cx="860" cy="1260" r="300" fill="url(#p)"/><g clip-path="url(#c)"><rect x="500" y="900" width="720" height="720" filter="url(#t)" opacity=".4"/></g><circle cx="860" cy="1260" r="302" fill="url(#d)"/><g transform="rotate(-18 860 1260)"><path d="M420 1260a440 92 0 0 0 880 0" fill="none" stroke="url(#r)" stroke-width="46" opacity=".92"/></g>` + orb('mo', 1095, 420, 60),
      `<filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".0022 .0035" numOctaves="5" seed="4"/><feColorMatrix values="${[mix(m, '#ff4fa0', 0.3), mix(m, '#5a2bd0', 0.3), mix(a, '#3a6bff', 0.6)].map((c, i) => { const v = parseInt(c.slice(1 + i * 2, 3 + i * 2), 16) / 255; return `${(v * 1.6).toFixed(2)} 0 ${(v * 0.9).toFixed(2)} 0 -.35` }).join(' ')} 0 1.6 0 0 -.35"/></filter><filter id="t"><feTurbulence type="fractalNoise" baseFrequency=".003 .028" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.6 0 0 0 -.5"/></filter><clipPath id="c"><circle cx="860" cy="1260" r="300"/></clipPath>` + rad('v', [[0.3, '#070819', 0], [1, '#070819', 0.85]], 'cx=".5" cy=".5" r=".75"') + rad('p', [[0, pale(a, 0.5)], [0.5, a], [1, dark(a, 0.5)]], 'cx=".3" cy=".28" r=".85"') + rad('d', [[0.35, '#000014', 0], [0.95, '#000014', 0.88]], 'cx=".3" cy=".26" r=".9"') + lin('r', [[0, pale(a, 0.7), 0.15], [0.3, pale(a, 0.7)], [0.7, mix(a, m, 0.4)], [1, pale(a, 0.3), 0.2]], 'x1="0" x2="1"') + ball('mo', '#a9adc4') + blur('b1', 6) + blur('b2', 1))
  },
  sea([m, a]) {
    const rnd = dice(5); const waves = Array.from({ length: 90 }, () => { const t = rnd() ** 1.5; const y = 905 + t * 780; const w = 20 + t * 190; const x = 600 + (rnd() - 0.5) * (160 + t * 700) - w / 2; return `<rect x="${x.toFixed()}" y="${y.toFixed()}" width="${w.toFixed()}" height="${(2 + t * 9).toFixed(1)}" rx="5" opacity="${(0.75 - t * 0.5).toFixed(2)}"/>` }).join('')
    const clouds = Array.from({ length: 16 }, () => `<ellipse cx="${(rnd() * 1200).toFixed()}" cy="${(420 + rnd() * 330).toFixed()}" rx="${(140 + rnd() * 240).toFixed()}" ry="${(9 + rnd() * 24).toFixed()}"/>`).join('')
    return svg(full('url(#g)') + '<circle cx="600" cy="850" r="560" fill="url(#s)"/>' + `<g fill="${mix(m, '#ff7a6b', 0.45)}" opacity=".42" filter="url(#b)">${clouds}</g><circle cx="600" cy="850" r="128" fill="#fff6d8"/><rect y="890" width="1200" height="810" fill="url(#w)"/><g fill="#ffe7b0">${waves}</g>` + GRAIN[0],
      lin('g', [[0, dark(m, 0.15)], [0.25, mix(m, '#ff6f91', 0.5)], [0.42, mix(a, '#ff9a5a', 0.5)], [0.53, '#ffdf9e']]) + rad('s', [[0, '#fff0bd', 0.95], [0.35, '#ffc978', 0.45], [1, '#ffc978', 0]]) + lin('w', [[0, mix(a, '#ff9a5a', 0.5)], [0.16, mix(m, '#ff6f91', 0.35)], [1, dark(m, 0.5)]]) + blur('b', 16) + GRAIN[1])
  },
  lights([m, a]) {
    const rnd = dice(41); const dots = Array.from({ length: 46 }, (_, i) => `<circle cx="${(rnd() * 1200).toFixed()}" cy="${(rnd() ** 0.8 * 1700).toFixed()}" r="${(18 + rnd() * 88).toFixed()}" fill="${i % 3 ? a : pale(a, 0.6)}" opacity="${(0.1 + rnd() * 0.35).toFixed(2)}"${i % 2 ? ' filter="url(#b)"' : ` stroke="${pale(a, 0.7)}" stroke-opacity=".5" stroke-width="2"`}/>`).join('')
    const dust = Array.from({ length: 110 }, () => `<circle cx="${(rnd() * 1200).toFixed()}" cy="${(rnd() * 1700).toFixed()}" r="${(1 + rnd() * 4).toFixed(1)}"/>`).join('')
    return svg(full('url(#g)') + dots + `<g fill="${pale(a, 0.75)}" opacity=".85">${dust}</g>` + full('url(#v)'), rad('g', [[0, mix(m, a, 0.22)], [1, dark(m, 0.68)]], 'cx=".5" cy=".4" r=".85"') + rad('v', [[0.45, '#000', 0], [1, '#000', 0.5]], 'cx=".5" cy=".5" r=".8"') + blur('b', 9))
  },
  papercut([m, a]) {
    const rnd = dice(11); const n = 6
    return svg(full(pale(a, 0.55)) + Array.from({ length: n }, (_, i) => { const t = i / (n - 1); const c = t < 0.5 ? mix(pale(a, 0.25), mix(a, '#ff6f91', 0.55), t * 2) : mix(mix(a, '#ff6f91', 0.55), m, (t - 0.5) * 2); return `<path d="${ridge(rnd, 620 + i * 185, 300 - i * 22, 0)}" fill="${c}" filter="url(#s)"/>` }).join('') + `<circle cx="880" cy="260" r="150" fill="#fff7e2" filter="url(#s)"/>` + GRAIN[0],
      '<filter id="s" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="-10" stdDeviation="16" flood-opacity=".38"/></filter>' + GRAIN[1])
  },
  marble([m, a]) {
    const vein = (o) => `<path d="M-40 ${300 + o}C260 ${180 + o} 420 ${520 + o} 700 ${360 + o}S1080 ${120 + o} 1260 ${260 + o}" fill="none" stroke="url(#k)" stroke-width="${o ? 3 : 8}" filter="url(#w)"/>`
    return svg(full(pale(m, 0.93)) + '<rect width="1200" height="1700" filter="url(#n)"/>' + vein(0) + vein(90) + vein(1120) + vein(1190) + full('url(#l)'),
      `<filter id="n"><feTurbulence type="turbulence" baseFrequency=".0016 .0042" numOctaves="6" seed="12"/><feColorMatrix values="${[0, 1, 2].map((i) => `0 0 0 0 ${(parseInt(m.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(2)}`).join(' ')} -3.2 0 0 0 .62"/></filter><filter id="w" x="-5%" y="-60%" width="110%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="4" seed="3"/><feDisplacementMap in="SourceGraphic" scale="150"/></filter>` + lin('k', [[0, dark(a, 0.25)], [0.3, pale(a, 0.6)], [0.55, a], [0.8, pale(a, 0.7)], [1, dark(a, 0.2)]], 'x1="0" x2="1" gradientUnits="objectBoundingBox"') + lin('l', [[0, '#fff', 0.5], [0.5, '#fff', 0], [1, m, 0.14]], 'x1="0" y1="0" x2="1" y2="1"'))
  },
  board([, a]) {
    const f = `fill="none" stroke="#f3f6ee" stroke-width="5" stroke-linecap="round" opacity=".5" filter="url(#c)"`
    return svg(full('#8a5a34') + '<rect width="1200" height="1700" filter="url(#w)" opacity=".55"/>' + '<rect x="42" y="42" width="1116" height="1616" rx="10" fill="#000" opacity=".5" filter="url(#b)"/><rect x="56" y="56" width="1088" height="1588" rx="6" fill="url(#g)"/><rect x="56" y="56" width="1088" height="1588" filter="url(#d)" opacity=".5"/>' + `<g ${f}><path d="M90 1330h250M110 1350V1110M110 1330q90 -250 210 -190"/><circle cx="1010" cy="220" r="74"/><path d="M1010 146v148M936 220h148"/><path d="M880 1470l110-190 110 190z"/><path d="M130 190q60-90 120 0t120 0"/></g><rect x="420" y="1600" width="120" height="22" rx="6" fill="#fff"/><rect x="570" y="1602" width="90" height="20" rx="6" fill="${a}"/>`,
      rad('g', [[0, '#3c6a57'], [1, '#1b3a30']], 'cx=".45" cy=".4" r=".8"') + '<filter id="d"><feTurbulence type="fractalNoise" baseFrequency=".004 .012" numOctaves="4" seed="8"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.1 0 0 0 -.42"/></filter><filter id="w"><feTurbulence type="fractalNoise" baseFrequency=".003 .07" numOctaves="4" seed="2"/><feColorMatrix values="0 0 0 0 .22 0 0 0 0 .1 0 0 0 0 .03 2 0 0 0 -.6"/></filter><filter id="c" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".25" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>' + blur('b', 10))
  },
  study([m, a]) {
    const book = (x, y, w, h, c, r = 0) => `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#sh)"/><rect x="${x + w - 46}" y="${y + 9}" width="40" height="${h - 18}" fill="#fbf3df"/><path d="M${x + w - 46} ${y + h * 0.35}h40M${x + w - 46} ${y + h * 0.55}h40M${x + w - 46} ${y + h * 0.75}h40" stroke="#cdbd98" stroke-width="2"/><rect x="${x + 50}" y="${y + 8}" width="14" height="${h - 16}" fill="${pale(a, 0.4)}"/></g>`
    const pencil = (x, c, r, t) => `<g transform="rotate(${r} ${x} 1340)"><rect x="${x - 11}" y="${t}" width="22" height="${1340 - t}" fill="${c}"/><rect x="${x - 11}" y="${t}" width="7" height="${1340 - t}" fill="#fff" opacity=".35"/><path d="M${x - 11} ${t}l11-40 11 40z" fill="#f0cf9c"/><path d="M${x - 4} ${t - 25}l4-15 4 15z" fill="${dark(c, 0.5)}"/></g>`
    return svg(full('url(#g)') + '<path d="M620 0h420L760 1400H240z" fill="#fff" opacity=".2" filter="url(#b)"/><rect y="1400" width="1200" height="300" fill="url(#t)"/><rect y="1400" width="1200" height="300" filter="url(#w)" opacity=".5"/><ellipse cx="400" cy="1452" rx="400" ry="30" opacity=".4" filter="url(#b2)"/><ellipse cx="950" cy="1452" rx="200" ry="24" opacity=".4" filter="url(#b2)"/>'
      + book(70, 1350, 620, 92, m) + book(110, 1264, 540, 86, a) + book(90, 1186, 520, 78, mix(m, '#ff6f91', 0.6)) + `<circle cx="330" cy="1112" r="76" fill="url(#ap)"/><path d="M330 1046q4-40 30-54" stroke="#5b3a1d" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M344 1018q52-44 84-8-46 34-84 8z" fill="#5fae45"/><ellipse cx="303" cy="1082" rx="20" ry="12" fill="#fff" opacity=".7" filter="url(#b1)"/>`
      + pencil(905, '#ffb52e', -9, 1010) + pencil(950, '#ff5d5d', 1, 960) + pencil(995, '#3f8cff', 9, 1030) + `<path d="M840 1180h220l-18 262H858z" fill="url(#cu)"/><ellipse cx="950" cy="1180" rx="110" ry="17" fill="${dark(a, 0.5)}"/>` + GRAIN[0],
      lin('g', [[0, pale(m, 0.62)], [1, pale(a, 0.72)]], 'x1="0" y1="0" x2="1" y2="1"') + lin('t', [[0, '#c98d55'], [1, '#8d5730']]) + lin('sh', [[0, '#fff', 0.35], [0.3, '#fff', 0], [1, '#000', 0.35]]) + lin('cu', [[0, pale(a, 0.3)], [0.35, pale(a, 0.65)], [0.6, a], [1, dark(a, 0.4)]], 'x1="0" x2="1"') + rad('ap', [[0, '#ff9a86'], [0.5, '#e2332f'], [1, '#8c1016']], 'cx=".36" cy=".3" r=".8"') + '<filter id="w"><feTurbulence type="fractalNoise" baseFrequency=".004 .09" numOctaves="3" seed="6"/><feColorMatrix values="0 0 0 0 .25 0 0 0 0 .12 0 0 0 0 .04 1.9 0 0 0 -.6"/></filter>' + blur('b', 40) + blur('b1', 4) + blur('b2', 14) + GRAIN[1])
  },
  silk([m, a]) {
    // Folds: wide soft bands, a lit one beside a shaded one, all flowing the same way.
    const rnd = dice(19); let folds = ''
    for (let i = -3; i < 15; i++) {
      const y = i * 130 + rnd() * 40; const d = (o) => `M-150 ${(y + o).toFixed()}C250 ${(y + o - 330 + rnd() * 90).toFixed()} 560 ${(y + o + 400 - rnd() * 90).toFixed()} 1350 ${(y + o - 170).toFixed()}`
      const w = 34 + rnd() * 46
      folds += `<path d="${d(0)}" stroke="${dark(m, 0.62)}" stroke-width="${(w * 1.5).toFixed()}" opacity=".8"/><path d="${d(62)}" stroke="${mix(pale(m, 0.35), a, 0.4)}" stroke-width="${w.toFixed()}" opacity=".75"/><path d="${d(70)}" stroke="${pale(a, 0.55)}" stroke-width="${(w * 0.22).toFixed()}" opacity=".6"/>`
    }
    return svg(full(dark(m, 0.15)) + `<g fill="none" filter="url(#b)">${folds}</g>` + full('url(#l)') + GRAIN[0], blur('b', 21) + lin('l', [[0, '#000', 0.05], [0.5, '#000', 0.28], [1, '#000', 0.45]]) + GRAIN[1])
  },
  splash([m, a]) {
    const rnd = dice(31); const cols = [m, a, mix(m, '#ff4f8b', 0.65), mix(a, '#3fd0c9', 0.6)]
    const blots = Array.from({ length: 13 }, (_, i) => { const edge = i % 2; return `<circle cx="${(rnd() * 1200).toFixed()}" cy="${(edge ? 40 + rnd() * 330 : 1330 + rnd() * 330).toFixed()}" r="${(110 + rnd() * 190).toFixed()}" fill="${cols[i % 4]}" opacity="${(0.45 + rnd() * 0.35).toFixed(2)}"/>` }).join('')
    const drops = Array.from({ length: 60 }, (_, i) => `<circle cx="${(rnd() * 1200).toFixed()}" cy="${(rnd() * 1700).toFixed()}" r="${(3 + rnd() ** 3 * 22).toFixed()}" fill="${cols[i % 4]}"/>`).join('')
    return svg(full('#fffdf8') + `<g filter="url(#w)" style="mix-blend-mode:multiply">${blots}</g><g filter="url(#e)" opacity=".8">${drops}</g>` + GRAIN[0],
      '<filter id="w" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".007" numOctaves="5" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="260" result="d"/><feGaussianBlur in="d" stdDeviation="2"/></filter><filter id="e"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter>' + GRAIN[1])
  },
  balloons([m, a]) {
    const one = (id, x, y, r) => `<path d="M${x} ${y + r * 1.25}q${r * 0.3} ${r * 1.4} -${r * 0.1} ${r * 3}" stroke="#ffffff" stroke-width="3" fill="none" opacity=".7"/><path d="M${x - 14} ${y + r * 1.32}l14-24 14 24z" fill="${dark(a, 0.2)}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.22}" fill="url(#${id})"/><ellipse cx="${x - r * 0.38}" cy="${y - r * 0.5}" rx="${r * 0.15}" ry="${r * 0.34}" fill="#fff" opacity=".7" filter="url(#b1)" transform="rotate(24 ${x - r * 0.38} ${y - r * 0.5})"/>`
    const rnd = dice(9); const bits = Array.from({ length: 70 }, (_, i) => `<rect x="${(rnd() * 1200).toFixed()}" y="${(rnd() * 1700).toFixed()}" width="${(8 + rnd() * 16).toFixed()}" height="${(5 + rnd() * 8).toFixed()}" fill="${[a, pale(a, 0.5), '#ff6f91', '#fff', '#5ad1e6'][i % 5]}" transform="rotate(${(rnd() * 360).toFixed()} ${(rnd() * 1200).toFixed()} ${(rnd() * 1700).toFixed()})"/>`).join('')
    return svg(full('url(#g)') + full('url(#l)') + bits + one('b3', 1020, 560, 130) + one('b2', 150, 480, 135) + one('o1', 60, 190, 125) + one('b4', 1130, 210, 140) + one('o1', 940, 120, 100) + one('b3', 270, 110, 95) + GRAIN[0],
      lin('g', [[0, mix(m, '#ffffff', 0.12)], [1, dark(m, 0.35)]]) + rad('l', [[0, '#fff', 0.3], [1, '#fff', 0]], 'cx=".5" cy=".55" r=".6"') + ball('o1', a) + ball('b2', '#ff5d8f') + ball('b3', '#35c2d6') + ball('b4', '#8a6cff') + blur('b1', 7) + GRAIN[1])
  },
}
export const sceneAsset = (name, colors) => SCENES[name]?.(colors)
