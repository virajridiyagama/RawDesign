// A small PDF made of pictures: every page is one or more JPEGs at an exact size in mm.
// Pictures may be Uint8Array or Blob, so a long diary never has to sit in memory as text.
const pt = (mm) => ((mm * 72) / 25.4).toFixed(2)
const size = (b) => (b.byteLength ?? b.size)

export function pdfOf() {
  const parts = []; const at = []; const kids = []
  let length = 0; const enc = new TextEncoder()
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); length += size(b) }
  const object = (n, ...body) => { at[n] = length; put(`${n} 0 obj\n`); body.forEach(put); put('\nendobj\n') }
  let next = 3 // 1 is the catalogue, 2 the list of pages
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]))
  return {
    // pictures: [{ jpeg, pw, ph (pixels), x, y, w, h (mm from the top left) }]
    page(W, H, pictures) {
      const names = pictures.map((p) => {
        const n = next++
        object(n, `<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${size(p.jpeg)} >>\nstream\n`, p.jpeg, '\nendstream')
        return n
      })
      const draw = pictures.map((p, i) => `q ${pt(p.w)} 0 0 ${pt(p.h)} ${pt(p.x)} ${pt(H - p.y - p.h)} cm /I${i} Do Q`).join('\n')
      const content = next++; object(content, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`)
      const page = next++; kids.push(page)
      object(page, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pt(W)} ${pt(H)}] /Resources << /XObject << ${names.map((n, i) => `/I${i} ${n} 0 R`).join(' ')} >> >> /Contents ${content} 0 R >>`)
    },
    // The finished file, as pieces for new Blob(pieces).
    end() {
      object(1, '<< /Type /Catalog /Pages 2 0 R >>')
      object(2, `<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((n) => `${n} 0 R`).join(' ')}] >>`)
      const start = length
      put(`xref\n0 ${next}\n0000000000 65535 f \n${Array.from({ length: next - 1 }, (_, i) => `${String(at[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${next} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`)
      return parts
    },
  }
}
