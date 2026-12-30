// Singlish (romanised) -> Sinhala Unicode. Longest match first, case sensitive.
const CONSONANTS = {
  zdh: 'ඳ', thh: 'ථ', ddh: 'ධ', chh: 'ඡ',
  zg: 'ඟ', zj: 'ඦ', zd: 'ඬ', kh: 'ඛ', gh: 'ඝ', ch: 'ච', jh: 'ඣ', th: 'ත', Th: 'ථ',
  dh: 'ද', Dh: 'ධ', ph: 'ඵ', bh: 'භ', sh: 'ශ', Sh: 'ෂ', kn: 'ඤ', jn: 'ඥ', Lu: 'ළු',
  k: 'ක', g: 'ග', c: 'ච', j: 'ජ', t: 'ට', T: 'ඨ', d: 'ඩ', D: 'ඪ', N: 'ණ', n: 'න',
  p: 'ප', b: 'බ', B: 'ඹ', m: 'ම', y: 'ය', r: 'ර', l: 'ල', L: 'ළ', w: 'ව', v: 'ව',
  s: 'ස', S: 'ෂ', h: 'හ', f: 'ෆ',
}
delete CONSONANTS.Lu

// [independent letter, vowel sign]
const VOWELS = {
  aee: ['ඈ', 'ෑ'], Aa: ['ඈ', 'ෑ'],
  aa: ['ආ', 'ා'], ae: ['ඇ', 'ැ'], ii: ['ඊ', 'ී'], uu: ['ඌ', 'ූ'], ee: ['ඒ', 'ේ'],
  oo: ['ඕ', 'ෝ'], ai: ['ඓ', 'ෛ'], au: ['ඖ', 'ෞ'], Ruu: ['ඎ', 'ෲ'], Ru: ['ඍ', 'ෘ'],
  a: ['අ', ''], A: ['ඇ', 'ැ'], i: ['ඉ', 'ි'], u: ['උ', 'ු'], e: ['එ', 'ෙ'],
  o: ['ඔ', 'ො'], R: ['ඍ', 'ෘ'],
}

const HAL = '\u0DCA'
const ZWJ = '\u200D'
const byLength = (o) => Object.keys(o).sort((a, b) => b.length - a.length)
const C_KEYS = byLength(CONSONANTS)
const V_KEYS = byLength(VOWELS)
const match = (keys, s, i) => keys.find((k) => s.startsWith(k, i))

export function singlishToSinhala(input) {
  let out = ''
  let i = 0
  while (i < input.length) {
    // "n" before k/g/h is written as anusvara: lankaa, ganga, sinhala
    if (input[i] === 'n' && i > 0 && /[aeiouA]/.test(input[i - 1]) && /[kgh]/.test(input[i + 1] || '')) {
      out += 'ං'; i += 1; continue
    }
    if (input[i] === 'x') { out += 'ං'; i += 1; continue }
    if (input[i] === 'H') { out += 'ඃ'; i += 1; continue }

    const c = match(C_KEYS, input, i)
    if (c) {
      let letters = CONSONANTS[c]
      i += c.length
      // rakaaraya and yansaya: kr, pr, dhy ...
      const next = input[i]
      if ((next === 'r' || next === 'y') && !(next === 'r' && c === 'r') && !(next === 'y' && c === 'y')) {
        if (match(V_KEYS, input, i + 1)) {
          letters += HAL + ZWJ + CONSONANTS[next]
          i += 1
        }
      }
      const v = match(V_KEYS, input, i)
      if (v) { out += letters + VOWELS[v][1]; i += v.length }
      else out += letters + HAL
      continue
    }
    const v = match(V_KEYS, input, i)
    if (v) { out += VOWELS[v][0]; i += v.length; continue }
    out += input[i]
    i += 1
  }
  return out
}

// Converts the Latin word that ends at `caret`. Returns null when there is nothing to convert.
export function convertLastWord(text, caret) {
  const m = text.slice(0, caret).match(/[A-Za-z]+$/)
  if (!m) return null
  const start = caret - m[0].length
  const word = singlishToSinhala(m[0])
  return { text: text.slice(0, start) + word + text.slice(caret), caret: start + word.length }
}
