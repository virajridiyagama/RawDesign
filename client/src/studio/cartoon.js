// Turns a photo into a drawing, on the user's own computer: the picture is never sent anywhere.
// Flat paint comes from an edge-keeping smoother, ink lines from the difference of two blurs.
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
const step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

function blur(src, w, h, r) {
  if (r < 1) return Float32Array.from(src)
  let a = Float32Array.from(src); let b = new Float32Array(src.length)
  const pass = (from, to, n, m, stepIn, stepLine) => {
    const size = r * 2 + 1
    for (let l = 0; l < m; l++) {
      const o = l * stepLine; let sum = 0
      for (let i = -r; i <= r; i++) sum += from[o + Math.min(n - 1, Math.max(0, i)) * stepIn]
      for (let i = 0; i < n; i++) { to[o + i * stepIn] = sum / size; sum += from[o + Math.min(n - 1, i + r + 1) * stepIn] - from[o + Math.max(0, i - r) * stepIn] }
    }
  }
  for (let i = 0; i < 2; i++) { pass(a, b, w, h, 1, w); pass(b, a, h, w, w, 1) }
  return a
}

// Every point takes the colour of its calmest neighbourhood, so areas go flat but outlines stay.
function flatten(p, w, h, r) {
  const W = w + 1; const sums = Array.from({ length: 5 }, () => new Float64Array(W * (h + 1)))
  for (let y = 0; y < h; y++) {
    const row = [0, 0, 0, 0, 0]
    for (let x = 0; x < w; x++) {
      const i = y * w + x; const l = 0.3 * p[0][i] + 0.59 * p[1][i] + 0.11 * p[2][i]; const at = (y + 1) * W + x + 1
      row[0] += p[0][i]; row[1] += p[1][i]; row[2] += p[2][i]; row[3] += l; row[4] += l * l
      for (let c = 0; c < 5; c++) sums[c][at] = sums[c][at - W] + row[c]
    }
  }
  const out = [0, 1, 2].map(() => new Float32Array(w * h))
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let R = 0; let G = 0; let B = 0; let all = 0
    for (let q = 0; q < 4; q++) {
      const x0 = Math.max(0, q & 1 ? x : x - r); const x1 = Math.min(w, (q & 1 ? x + r : x) + 1)
      const y0 = Math.max(0, q & 2 ? y : y - r); const y1 = Math.min(h, (q & 2 ? y + r : y) + 1)
      const a = y0 * W + x0; const b = y0 * W + x1; const c = y1 * W + x0; const d = y1 * W + x1; const n = (x1 - x0) * (y1 - y0)
      const sum = (s) => (s[d] - s[b] - s[c] + s[a]) / n
      const mean = sum(sums[3]); const v = Math.max(0, sum(sums[4]) - mean * mean)
      const k = 1 / (0.00002 + v * v)
      R += sum(sums[0]) * k; G += sum(sums[1]) * k; B += sum(sums[2]) * k; all += k
    }
    const i = y * w + x; out[0][i] = R / all; out[1][i] = G / all; out[2][i] = B / all
  }
  return out
}

const light = (p, n) => { const l = new Float32Array(n); for (let i = 0; i < n; i++) l[i] = 0.3 * p[0][i] + 0.59 * p[1][i] + 0.11 * p[2][i]; return l }
const RECIPES = {
  cartoon: { r: 0.0065, rounds: 2, levels: 7, sharp: 5, sat: 1.4, lift: 1.08, ink: 1 },
  comic: { r: 0.008, rounds: 2, levels: 4, sharp: 9, sat: 1.7, lift: 1.12, ink: 1.35, dots: 1 },
  paint: { r: 0.012, rounds: 2, levels: 0, sat: 1.25, lift: 1.05, ink: 0.25, paper: 1 },
}

// Works in place on { width, height, data } and gives it back. amount 0 is the photo itself.
export function cartoon(px, kind, amount = 1) {
  const { width: w, height: h, data: d } = px; const n = w * h; const big = Math.max(w, h)
  let p = [0, 1, 2].map((c) => { const f = new Float32Array(n); for (let i = 0; i < n; i++) { const a = d[i * 4 + 3] / 255; f[i] = (d[i * 4 + c] / 255) * a + 1 - a } return f })
  const put = (i, r, g, b) => { const o = i * 4; d[o] += (clamp(r) * 255 - d[o]) * amount; d[o + 1] += (clamp(g) * 255 - d[o + 1]) * amount; d[o + 2] += (clamp(b) * 255 - d[o + 2]) * amount }
  if (kind === 'sketch') {
    const l = light(flatten(p, w, h, Math.max(1, Math.round(big * 0.002))), n); const soft = blur(l, w, h, Math.max(2, Math.round(big * 0.012)))
    for (let i = 0; i < n; i++) { const line = clamp(l[i] / Math.max(0.02, soft[i])); const v = clamp(line ** 2.6 * (0.62 + 0.38 * step(0.02, 0.5, l[i]))); put(i, 0.17 + v * 0.815, 0.17 + v * 0.805, 0.2 + v * 0.755) }
    return px
  }
  const o = RECIPES[kind] || RECIPES.cartoon
  const first = flatten(p, w, h, Math.max(1, Math.round(big * 0.0025)))
  const l0 = light(first, n)
  p = first
  for (let i = 0; i < o.rounds; i++) p = flatten(p, w, h, Math.max(1, Math.round(big * o.r)))
  const thin = Math.max(1, Math.round(big * 0.0014)); const near = blur(l0, w, h, thin); const far = blur(l0, w, h, Math.max(2, Math.round(thin * 2.4)))
  const cell = Math.max(4, big / 130)
  for (let i = 0; i < n; i++) {
    let r = p[0][i]; let g = p[1][i]; let b = p[2][i]
    const l = Math.max(0.004, 0.3 * r + 0.59 * g + 0.11 * b)
    let y = l
    if (o.levels) { const t = l * o.levels; const f = Math.floor(t); y = (f + 0.5 + Math.tanh(o.sharp * (t - f - 0.5)) * 0.5) / o.levels }
    y = clamp(y * o.lift)
    const k = Math.min(3, y / l); r = y + (r * k - y) * o.sat; g = y + (g * k - y) * o.sat; b = y + (b * k - y) * o.sat
    if (o.dots && y < 0.62) { // printed dots in the shade
      const x = i % w; const Y = (i / w) | 0; const u = (x + Y) / cell; const v = (x - Y) / cell
      const inside = Math.hypot(u - Math.round(u), v - Math.round(v)); const s = 1 - 0.3 * (1 - step(0.2, 0.32, inside)); r *= s; g *= s; b *= s
    }
    if (o.paper) { const z = Math.abs((Math.sin((i % w) * 12.9898 + ((i / w) | 0) * 78.233) * 43758.5453) % 1); const s = 0.975 + z * 0.05; r = (r * 0.94 + 0.06) * s; g = (g * 0.94 + 0.058) * s; b = (b * 0.94 + 0.052) * s }
    const ink = Math.min(1, step(0.012, 0.06, far[i] - near[i]) * o.ink)
    put(i, r + (0.09 - r) * ink, g + (0.07 - g) * ink, b + (0.1 - b) * ink)
  }
  return px
}
