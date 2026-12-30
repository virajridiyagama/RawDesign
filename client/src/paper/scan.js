// Small fixes for photographed and scanned pages, done on the teacher's own device.
const load = (url) => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = url })
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }
const result = (c) => ({ url: c.toDataURL('image/jpeg', 0.88), w: c.width, h: c.height })

export async function rotate(url) {
  const img = await load(url)
  const c = canvas(img.height, img.width)
  const ctx = c.getContext('2d')
  ctx.translate(c.width, 0); ctx.rotate(Math.PI / 2); ctx.drawImage(img, 0, 0)
  return result(c)
}

// Cuts a twentieth off one edge: a finger, the table, a black scanner border.
export async function trim(url, side) {
  const img = await load(url)
  const cut = side === 'left' || side === 'right' ? img.width * 0.05 : img.height * 0.05
  const c = side === 'left' || side === 'right' ? canvas(img.width - cut, img.height) : canvas(img.width, img.height - cut)
  c.getContext('2d').drawImage(img, side === 'left' ? -cut : 0, side === 'top' ? -cut : 0)
  return result(c)
}

// White paper and dark writing. The paper's brightness is estimated from a tiny copy
// (brightest neighbour, so the writing does not count) and divided out, which removes shadows.
export async function cleanScan(url) {
  const img = await load(url)
  const w = img.width; const h = img.height
  const sw = Math.max(1, Math.round(w / 16)); const sh = Math.max(1, Math.round(h / 16))
  const small = canvas(sw, sh)
  const sctx = small.getContext('2d')
  sctx.drawImage(img, 0, 0, sw, sh)
  const s = sctx.getImageData(0, 0, sw, sh)
  const lum = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
  const grey = Array.from({ length: sw * sh }, (_, i) => lum(s.data, i * 4))
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    let best = 0
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) best = Math.max(best, grey[Math.min(sh - 1, Math.max(0, y + dy)) * sw + Math.min(sw - 1, Math.max(0, x + dx))])
    const i = (y * sw + x) * 4
    s.data[i] = s.data[i + 1] = s.data[i + 2] = best
  }
  sctx.putImageData(s, 0, 0)
  const back = canvas(w, h)
  back.getContext('2d').drawImage(small, 0, 0, w, h)
  const paper = back.getContext('2d').getImageData(0, 0, w, h).data
  const c = canvas(w, h)
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0)
  const out = ctx.getImageData(0, 0, w, h)
  for (let i = 0; i < out.data.length; i += 4) {
    const v = lum(out.data, i) / Math.max(1, paper[i])
    out.data[i] = out.data[i + 1] = out.data[i + 2] = Math.max(0, Math.min(255, ((v - 0.45) / 0.43) * 255))
  }
  ctx.putImageData(out, 0, 0)
  return result(c)
}

// Keeps the part inside a box given in fractions of the picture.
export async function crop(url, { x, y, w, h }) {
  const img = await load(url)
  const c = canvas(img.width * w, img.height * h)
  c.getContext('2d').drawImage(img, -img.width * x, -img.height * y)
  return result(c)
}
