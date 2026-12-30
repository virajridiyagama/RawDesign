// Tiny markup used in question papers:  **bold**  and  $math$  with ^{} _{} \frac{}{} \sqrt{} and names such as \theta.
export const SYMBOLS = {
  times: '×', div: '÷', pm: '±', cdot: '·', leq: '≤', geq: '≥', neq: '≠', approx: '≈', infty: '∞', to: '→', degree: '°', propto: '∝', perp: '⊥', angle: '∠', therefore: '∴', rightleftharpoons: '⇌',
  alpha: 'α', beta: 'β', gamma: 'γ', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω', eta: 'η', epsilon: 'ε', Delta: 'Δ', Omega: 'Ω', Sigma: 'Σ', Phi: 'Φ',
}
// Chemical formulas are printed upright.
const upright = (nodes) => nodes.map((n) => (n.t === 'text' ? { ...n, i: false } : { ...n, ...(n.a && { a: upright(n.a) }), ...(n.b && Array.isArray(n.b) && { b: upright(n.b) }), ...(n.c && { c: upright(n.c) }) }))
const UPRIGHT = new Set('kg mg cm mm km nm ms Hz kHz MHz GHz Pa kPa MPa kW MW mW mol rad min eV MeV dB mA kJ MJ mV kV sin cos tan cot sec log ln max min day sv mSv lim'.split(' '))

function math(s, i, stop) {
  const out = []
  const add = (v, italic) => { const last = out.at(-1); if (last?.t === 'text' && Boolean(last.i) === Boolean(italic)) last.v += v; else out.push(italic ? { t: 'text', v, i: true } : { t: 'text', v }) }
  let unit = false // letters after "5 " or after another unit are units: 5 N, 10 m s
  const group = () => {
    while (s[i] === ' ') i++
    if (s[i] === '{') { const r = math(s, i + 1, '}'); i = r.i; return r.out }
    if (i >= s.length || s[i] === stop) return []
    const r = math(s[i] === '\\' ? s.slice(i).match(/^\\[A-Za-z]*/)[0] : s[i], 0)
    i += s[i] === '\\' ? s.slice(i).match(/^\\[A-Za-z]*/)[0].length : 1
    return r.out
  }
  while (i < s.length) {
    const c = s[i]
    if (c === stop) return { out, i: i + 1 }
    if (c === '^' || c === '_') { i++; out.push({ t: c === '^' ? 'sup' : 'sub', c: group() }); continue }
    if (c === '\\') {
      const name = s.slice(i + 1).match(/^[A-Za-z]*/)[0]
      i += 1 + name.length
      if (name === 'frac') { const a = group(); out.push({ t: 'frac', a, b: group() }) }
      else if (name === 'sqrt') out.push({ t: 'sqrt', c: group() })
      else if (name === 'ce') out.push(...upright(group()))
      else if (name === 'arrow') { const a = upright(group()); out.push({ t: 'arrow', a, b: upright(group()) }) }
      else if (name === 'benzene') { const a = upright(group()); out.push({ t: 'ring', a, b: upright(group()) }) }
      else add(SYMBOLS[name] || name || '\\')
      if (SYMBOLS[name] && s[i] === ' ') i++
      unit = false
      continue
    }
    if (c === '"') { const end = s.indexOf('"', i + 1); const to = end < 0 ? s.length : end; add(s.slice(i + 1, to)); i = to + 1; continue }
    const word = s.slice(i).match(/^[A-Za-z]+/)?.[0]
    if (word) { const up = UPRIGHT.has(word) || unit; add(word, !up); i += word.length; unit = up; continue }
    if (/\d/.test(c)) unit = /^[\d.]+ /.test(s.slice(i))
    else if (c !== ' ' && c !== '.') unit = false
    add(c === '-' ? '−' : c); i++
  }
  return { out, i }
}

export function parseRich(text) {
  const out = []
  for (const part of String(text ?? '').split(/(\$[^$\n]+\$|\*\*[^*\n]+\*\*)/)) {
    if (/^\$[^$]+\$$/.test(part)) out.push(...math(part.slice(1, -1), 0).out)
    else if (/^\*\*[^*]+\*\*$/.test(part)) out.push({ t: 'text', v: part.slice(2, -2), b: true })
    else if (part) out.push({ t: 'text', v: part })
  }
  return out
}
export const plain = (nodes) => nodes.map((n) => (n.t === 'text' ? n.v : n.t === 'arrow' ? `${plain(n.a)} → ${plain(n.b)}` : n.t === 'ring' ? `${plain(n.a)}⌬${plain(n.b)}` : n.t === 'frac' ? `${plain(n.a)}/${plain(n.b)}` : n.t === 'sqrt' ? `√${plain(n.c)}` : plain(n.c))).join('')
// True when the caret sits between two $ signs on its line.
export const inMath = (text, caret) => (text.slice(text.lastIndexOf('\n', caret - 1) + 1, caret).split('$').length - 1) % 2 === 1
