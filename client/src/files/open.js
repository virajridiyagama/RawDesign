// Word and PDF files, opened in the browser. They are never sent to the server and nothing of them is kept.
import { tr } from '../i18n.js'
import { readDocx } from '../../../shared/docx-read.js'
import { flowText } from '../../../shared/flow.js'
import { fmToUnicode } from '../fm.js'
import { shrinkFile } from '../studio/render.js'

export const ACCEPT = '.docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
export const MOST = 30e6
export const loadPdf = () => import('./pdf.js')

const SAY = {
  notzip: tr('මේක Word (.docx) file එකක් නෙවෙයි.'), notdocx: tr('මේක Word (.docx) file එකක් නෙවෙයි.'), notpdf: tr('මේ PDF එක කියවන්න බැහැ. File එක කැඩිලා වෙන්න පුළුවන්.'),
  password: tr('මේ PDF එකට password එකක් තියෙනවා. Password එක අයින් කරලා දාන්න.'), big: tr('File එක ලොකු වැඩියි.'),
  doc: tr('මේක පරණ Word (.doc) file එකක්. Word එකේ open කරලා Save As → .docx විදිහට save කරලා දාන්න.'), kind: tr('Word (.docx) හරි PDF හරි file එකක් තෝරන්න.'),
}
export const sayError = (e) => SAY[e.code] || e.message

// { kind: 'docx' | 'pdf', bytes } by what is inside, not by the name.
export async function takeFile(file) {
  const stop = (code) => { throw Object.assign(new Error(SAY[code]), { code }) }
  if (file.size > MOST) stop('big')
  const bytes = new Uint8Array(await file.arrayBuffer()); const head = String.fromCharCode(...bytes.subarray(0, 1024))
  if (head.startsWith('PK')) return { kind: 'docx', bytes, name: file.name }
  if (head.includes('%PDF-')) return { kind: 'pdf', bytes, name: file.name }
  return stop(head.startsWith('\xd0\xcf\x11\xe0') ? 'doc' : 'kind')
}

// { blocks, pictures (Map), fm, scans, pages, broken, skipped }
export async function readFile(file, onPage) {
  const got = await takeFile(file)
  if (got.kind === 'docx') return { kind: 'docx', ...(await readDocx(got.bytes, fmToUnicode)) }
  return { kind: 'pdf', ...(await (await loadPdf()).readPdf(got.bytes, onPage)) }
}

// The file as text for the question reader, with its pictures numbered as they are marked in the text.
export async function fileForQuestions(file, onPage) {
  const got = await readFile(file, onPage); const order = []
  return { ...got, text: flowText(got.blocks, order), list: order.map((id) => got.pictures.get(id)) }
}
export async function shrinkPicture(p) {
  try { return await shrinkFile(new File([p.bytes], 'picture', { type: p.type }), 900, 'paper') } catch { return null }
}
