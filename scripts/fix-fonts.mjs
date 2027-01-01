// Yaldevi, Gemunu Libre and Stick No Bills draw ෝ as ො: their rule that joins ා and ් gives plain ා back.
// This writes copies with the right letter into client/src/fonts. Run again after updating the @fontsource packages.
import fs from 'node:fs'
import zlib from 'node:zlib'

const from = new URL('../node_modules/@fontsource/', import.meta.url); const to = new URL('../client/src/fonts/', import.meta.url)
const u16 = (b, o) => b.readUInt16BE(o)
const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB']

function glyphs(cmap) {
  const map = {}
  for (let i = 0; i < u16(cmap, 2); i++) {
    const o = cmap.readUInt32BE(8 + i * 8)
    if (u16(cmap, o) !== 4) continue
    const s = u16(cmap, o + 6) / 2
    for (let k = 0; k < s; k++) {
      const [end, start, delta] = [u16(cmap, o + 14 + k * 2), u16(cmap, o + 16 + (s + k) * 2), u16(cmap, o + 16 + (2 * s + k) * 2)]; const at = o + 16 + (3 * s + k) * 2; const r = u16(cmap, at)
      for (let c = start; c <= end && c < 65535; c++) map[c] = (r ? u16(cmap, at + r + (c - start) * 2) + delta : c + delta) & 65535
    }
  }
  return map
}
const coverage = (g, o) => (u16(g, o) === 1 ? Array.from({ length: u16(g, o + 2) }, (_, i) => u16(g, o + 4 + i * 2)) : Array.from({ length: u16(g, o + 2) }, (_, i) => Array.from({ length: u16(g, o + 6 + i * 6) - u16(g, o + 4 + i * 6) + 1 }, (_, k) => u16(g, o + 4 + i * 6) + k)).flat())

function fix(gsub, map) {
  const [aa, stop, oo] = [map[0xdcf], map[0xdca], map[0xddd]]; const list = u16(gsub, 8); let right = 0; const wrong = []
  for (let i = 0; i < u16(gsub, list); i++) {
    const look = list + u16(gsub, list + 2 + i * 2)
    for (let k = 0; k < u16(gsub, look + 4); k++) {
      let s = look + u16(gsub, look + 6 + k * 2); let type = u16(gsub, look)
      if (type === 7) { type = u16(gsub, s + 2); s += gsub.readUInt32BE(s + 4) }
      if (type === 1 && u16(gsub, s) === 2) { const at = coverage(gsub, s + u16(gsub, s + 2)).indexOf(oo); if (at >= 0) right = u16(gsub, s + 6 + at * 2) }
      if (type === 4) coverage(gsub, s + u16(gsub, s + 2)).forEach((first, c) => {
        const set = s + u16(gsub, s + 6 + c * 2)
        for (let z = 0; z < u16(gsub, set); z++) { const l = set + u16(gsub, set + 2 + z * 2); if (first === aa && u16(gsub, l + 2) === 2 && u16(gsub, l + 4) === stop && u16(gsub, l) === aa) wrong.push(l) }
      })
    }
  }
  if (!right || wrong.length !== 1) throw new Error('not the expected font')
  gsub.writeUInt16BE(right, wrong[0])
}

function woff2(file) {
  let at = 48; const tables = {}; let start = 0
  const number = () => { let n = 0; for (;;) { const b = file[at++]; n = n * 128 + (b & 127); if (!(b & 128)) return n } }
  for (let i = 0; i < u16(file, 12); i++) {
    const flags = file[at++]; const tag = (flags & 63) === 63 ? file.toString('latin1', at, (at += 4)) : KNOWN[flags & 63]; const version = flags >> 6
    const size = number(); const kept = (['glyf', 'loca'].includes(tag) ? version !== 3 : version !== 0) ? number() : size
    tables[tag] = [start, kept]; start += kept
  }
  const body = zlib.brotliDecompressSync(file.subarray(at, at + file.readUInt32BE(20))); const get = (t) => body.subarray(tables[t][0], tables[t][0] + tables[t][1])
  fix(get('GSUB'), glyphs(get('cmap')))
  const packed = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_FONT, [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } })
  const head = Buffer.from(file.subarray(0, at)); const out = Buffer.concat([head, packed, Buffer.alloc((4 - ((at + packed.length) % 4)) % 4)])
  out.writeUInt32BE(out.length, 8); out.writeUInt32BE(packed.length, 20); out.fill(0, 28, 48)
  return out
}

let css = '/* Made by scripts/fix-fonts.mjs: the same fonts (SIL Open Font License) with ෝ put right. */\n'
for (const [id, family] of [['yaldevi', 'Yaldevi'], ['gemunu-libre', 'Gemunu Libre'], ['stick-no-bills', 'Stick No Bills']]) {
  for (const weight of [400, 700]) {
    const name = `${id}-sinhala-${weight}.woff2`
    fs.writeFileSync(new URL(name, to), woff2(fs.readFileSync(new URL(`${id}/files/${id}-sinhala-${weight}-normal.woff2`, from))))
    css += `@font-face { font-family: '${family}'; font-weight: ${weight}; font-display: swap; src: url(./${name}) format('woff2'); unicode-range: U+0964-0965, U+0D81-0DF4, U+1CF2, U+200C-200D, U+25CC, U+111E1-111F4; }\n`
  }
  fs.copyFileSync(new URL(`${id}/LICENSE`, from), new URL(`${id}-LICENSE.txt`, to))
}
fs.writeFileSync(new URL('fonts.css', to), css)
