// Reads a PDF on the teacher's own device. Loaded only when a PDF is opened.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.mjs?worker&url'
import { isFm } from '../../../shared/flow.js'
import { broken, drawnOrder, orderSinhala, pagesToBlocks } from '../../../shared/pdf-lines.js'
import { fmToUnicode } from '../fm.js'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
const { OPS, Util } = pdfjs

export const openPdf = async (bytes) => {
  const job = pdfjs.getDocument({ data: bytes, useWasm: false, isEvalSupported: false, enableXfa: false, verbosity: 0 })
  try { const doc = await job.promise; return { doc, close: () => job.destroy() } } catch (e) { job.destroy(); throw Object.assign(new Error(e.message), { code: e.name === 'PasswordException' ? 'password' : 'notpdf' }) }
}
export async function drawPdfPage(page, scale) {
  const view = page.getViewport({ scale }); const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(view.width)); c.height = Math.max(1, Math.round(view.height))
  await page.render({ canvas: c, viewport: view, background: '#ffffff' }).promise
  return c
}
const jpeg = (c, q = 0.86) => new Promise((done) => c.toBlob(done, 'image/jpeg', q))

// Where the pictures of a page stand, in points from its top left corner.
async function places(page, view) {
  const list = await page.getOperatorList(); const out = []; const stack = []; let now = view.transform
  list.fnArray.forEach((fn, i) => {
    const a = list.argsArray[i]
    if (fn === OPS.save) stack.push(now)
    else if (fn === OPS.restore) now = stack.pop() || view.transform
    else if (fn === OPS.transform) now = Util.transform(now, a)
    else if (fn === OPS.paintFormXObjectBegin) { stack.push(now); if (a[0]) now = Util.transform(now, a[0]) } else if (fn === OPS.paintFormXObjectEnd) now = stack.pop() || view.transform
    else if ([OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintImageMaskXObject].includes(fn)) {
      const at = ([x, y]) => [now[0] * x + now[2] * y + now[4], now[1] * x + now[3] * y + now[5]]
      const corners = [[0, 0], [1, 0], [0, 1], [1, 1]].map(at); const xs = corners.map((c) => c[0]); const ys = corners.map((c) => c[1])
      const x = Math.max(0, Math.min(...xs)); const y = Math.max(0, Math.min(...ys))
      out.push({ x, y, w: Math.min(view.width, Math.max(...xs)) - x, h: Math.min(view.height, Math.max(...ys)) - y })
    }
  })
  return out
}
// Strips and tiles of one picture are put together.
function together(list) {
  const out = []
  for (let p of list) {
    for (;;) { const i = out.findIndex((q) => p.x < q.x + q.w + 2 && q.x < p.x + p.w + 2 && p.y < q.y + q.h + 2 && q.y < p.y + p.h + 2); if (i < 0) break; const [q] = out.splice(i, 1); const x = Math.min(p.x, q.x); const y = Math.min(p.y, q.y); p = { x, y, w: Math.max(p.x + p.w, q.x + q.w) - x, h: Math.max(p.y + p.h, q.y + q.h) - y } }
    out.push(p)
  }
  return out
}

export async function readPdf(bytes, onPage = () => {}, clean = true) {
  const { doc, close } = await openPdf(bytes)
  try {
    const pages = []; const pictures = new Map(); let fm = false; let scans = 0; let bare = ''
    const count = Math.min(doc.numPages, 60)
    for (let n = 1; n <= count; n++) {
      onPage(n, count)
      const page = await doc.getPage(n); const view = page.getViewport({ scale: 1 })
      const found = await places(page, view) // also loads the fonts, whose names are needed below
      const { items } = await page.getTextContent({ includeMarkedContent: true, disableNormalization: true })
      const pieces = []; const open = []; let real = null; let space = false
      const add = (x, t) => {
        const m = Util.transform(view.transform, x.transform); const size = Math.hypot(m[2], m[3]) || x.height
        if (Math.abs(m[1]) > Math.abs(m[0]) || !size) return null // text standing on its side
        const font = page.commonObjs.has(x.fontName) ? page.commonObjs.get(x.fontName) : null; const name = font?.name || ''
        const p = { t, x: m[4], y: m[5], w: x.width, size, b: font?.bold || /bold|black/i.test(name), i: font?.italic || /italic|oblique/i.test(name), fm: isFm(name) }
        if (space) p.sp = true
        space = false; pieces.push(p); return p
      }
      for (const x of items) {
        if (x.type?.startsWith('begin')) { open.push(x.actual ?? null); if (x.actual != null) real = { depth: open.length, text: x.actual, piece: null }; continue }
        if (x.type === 'endMarkedContent') { if (real?.depth === open.length) real = null; open.pop(); continue }
        if (real && !real.piece && !x.str.trim()) { if (x.str) space = true; continue } // the gap before the word
        if (real) { if (!real.piece) real.piece = x.str || x.width ? add(x, real.text) : null; else real.piece.w = Math.max(real.piece.w, Util.transform(view.transform, x.transform)[4] + x.width - real.piece.x); continue }
        if (x.str && !x.str.trim()) space = true
        else if (x.str) { const p = add(x, x.str); if (p) { p.bare = true; bare += ' ' + x.str } }
      }
      for (const p of pieces) if (p.fm) { p.t = fmToUnicode(p.t); fm = true }
      const words = pieces.reduce((k, p) => k + p.t.trim().length, 0)
      const real1 = together(found.filter((p) => p.w > 24 && p.h > 24)).filter((p) => p.w * p.h < view.width * view.height * 0.8)
      if (words < 12 && found.some((p) => p.w * p.h > view.width * view.height * 0.3)) scans++
      const pics = []
      if (real1.length) {
        const c = await drawPdfPage(page, 2.2)
        for (const [i, p] of real1.entries()) {
          const cut = document.createElement('canvas'); cut.width = Math.round(p.w * 2.2); cut.height = Math.round(p.h * 2.2)
          cut.getContext('2d').drawImage(c, -p.x * 2.2, -p.y * 2.2)
          const id = `p${n}-${i}`; pictures.set(id, { id, type: 'image/jpeg', bytes: new Uint8Array(await (await jpeg(cut)).arrayBuffer()) })
          pics.push({ ...p, pic: id })
        }
      }
      pages.push({ width: view.width, height: view.height, pieces: pieces.filter((p) => !pics.some((q) => p.x > q.x && p.x + p.w < q.x + q.w && p.y > q.y && p.y < q.y + q.h)), pics })
      page.cleanup()
    }
    if (drawnOrder(bare)) for (const p of pages) for (const x of p.pieces) if (x.bare && !x.fm) x.drawn = true
    const blocks = pagesToBlocks(pages, { clean })
    const text = pages.map((p) => p.pieces.map((x) => x.t).join(' ')).join(' ')
    return { blocks, pictures, fm, scans, pages: count, cut: doc.numPages > count, skipped: 0, broken: broken(text), width: pages[0]?.width, height: pages[0]?.height }
  } finally { close() }
}

// Every page as a picture, for scans and for a Word file that must look the same.
export async function pdfPictures(bytes, onPage = () => {}, scale = 2) {
  const { doc, close } = await openPdf(bytes)
  try {
    const out = []; const count = Math.min(doc.numPages, 60)
    for (let n = 1; n <= count; n++) {
      onPage(n, count)
      const page = await doc.getPage(n); const view = page.getViewport({ scale: 1 }); const c = await drawPdfPage(page, Math.min(scale, 2400 / Math.max(view.width, view.height)))
      out.push({ blob: await jpeg(c, 0.82), w: view.width, h: view.height }); c.width = 1; page.cleanup()
    }
    return out
  } finally { close() }
}
