// Makes a Word file in the browser from what was read. Loaded only when it is needed.
import { AlignmentType, Document, ImageRun, Packer, PageBreak, Paragraph, Tab, Table, TableCell, TableRow, TextRun, WidthType } from 'docx'
import { plain, parseRich } from '../../../shared/rich.js'

const ALIGN = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, justify: AlignmentType.JUSTIFIED }
const FONT = { ascii: 'Times New Roman', hAnsi: 'Times New Roman', cs: 'Iskoola Pota' }
const TYPE = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/bmp': 'bmp' }
// Letters XML cannot hold would make Word refuse the whole file.
const safe = (t) => t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
const px = (pt) => Math.round((pt * 96) / 72)

export function blocksToDocx({ blocks, pictures, width = 595, height = 842 }) {
  const room = Math.max(200, width - 108)
  const run = (r) => {
    if (r.pic) {
      const p = pictures.get(r.pic); if (!p || !TYPE[p.type]) return []
      const s = Math.min(1, room / (r.w || room)); return [new ImageRun({ type: TYPE[p.type], data: p.bytes, transformation: { width: Math.max(4, px((r.w || room) * s)), height: Math.max(4, px((r.h || r.w || room) * s)) } })]
    }
    if (r.br) return [new TextRun({ break: 1 })]
    const is = { font: FONT, bold: r.b, italics: r.i, ...(r.u && { underline: {} }), ...(r.size && { size: Math.round(Math.min(72, Math.max(5, r.size)) * 2), sizeComplexScript: Math.round(Math.min(72, Math.max(5, r.size)) * 2) }), ...(r.color && { color: r.color }), subScript: r.v === 'sub', superScript: r.v === 'sup' }
    const t = safe(r.math ? plain(parseRich(`$${r.math}$`)) : r.t || '')
    return t ? [new TextRun({ ...is, children: t.split(/(\t)/).filter(Boolean).map((x) => (x === '\t' ? new Tab() : x)) })] : []
  }
  const paragraph = (b) => new Paragraph({ alignment: ALIGN[b.align], spacing: { after: 80 }, ...((b.indent || b.level) && { indent: { left: Math.round(Math.min(room / 2, b.indent || b.level * 18) * 20) } }), children: [...(b.label ? [new TextRun({ font: FONT, text: b.label + ' ' })] : []), ...b.runs.flatMap(run)] })
  const make = (list) => {
    const out = []; let brk = false
    for (const b of list) {
      if (b.k === 'page') brk = out.length > 0
      else if (b.k === 'table') {
        const cols = Math.max(1, ...b.rows.map((r) => r.reduce((n, c) => n + c.span, 0)))
        if (brk) { out.push(new Paragraph({ children: [new PageBreak()] })); brk = false }
        const rows = b.rows.filter((r) => r.length).map((r) => new TableRow({ children: r.map((c) => new TableCell({ columnSpan: c.span, width: { size: Math.round((room / cols) * c.span * 20), type: WidthType.DXA }, margins: { left: 80, right: 80 }, children: c.blocks.some((x) => x.k !== 'page') ? make(c.blocks) : [new Paragraph('')] })) }))
        if (rows.length) out.push(new Table({ rows, width: { size: room * 20, type: WidthType.DXA } }), new Paragraph({ spacing: { after: 0 }, children: [] }))
      } else { if (brk) out.push(new Paragraph({ children: [new PageBreak()] })); brk = false; out.push(paragraph(b)) }
    }
    return out.length ? out : [new Paragraph('')]
  }
  return Packer.toBlob(new Document({ sections: [{ properties: { page: { size: { width: Math.round(width * 20), height: Math.round(height * 20) }, margin: { top: 900, bottom: 900, left: 1080, right: 1080 } } }, children: make(blocks) }] }))
}

// One picture to a page: looks exactly the same, but its words cannot be changed.
export async function picturesToDocx(pages) {
  const sections = []
  for (const p of pages) sections.push({ properties: { page: { size: { width: Math.round(p.w * 20), height: Math.round(p.h * 20) }, margin: { top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 } } }, children: [new Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: 'exact' }, children: [new ImageRun({ type: 'jpg', data: new Uint8Array(await p.blob.arrayBuffer()), transformation: { width: px(p.w), height: px(p.h) }, floating: { horizontalPosition: { relative: 'page', offset: 0 }, verticalPosition: { relative: 'page', offset: 0 }, wrap: { type: 0 } } })] })] })
  return Packer.toBlob(new Document({ sections }))
}
