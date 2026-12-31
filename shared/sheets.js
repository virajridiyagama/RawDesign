// Sizes of paper, in mm, and how the pages of a question paper are laid on them.
export const SIZES = { A4: [210, 297], A5: [148, 210], A3: [297, 420], B5: [176, 250], Letter: [215.9, 279.4], Legal: [215.9, 355.6] }
// one: a page on each side. two: two pages side by side. booklet: two side by side, in the order for folding in half.
export const LAYOUTS = ['one', 'two', 'booklet']
export const sizeOf = (name) => (Object.hasOwn(SIZES, name) ? SIZES[name] : SIZES.A4)
export const sheetSize = (name, layout) => { const [w, h] = sizeOf(name); return layout === 'two' || layout === 'booklet' ? [h, w] : [w, h] }

// "1-3, 5" as page numbers in order. Nothing typed means every page.
export function pickPages(text, count) {
  const all = Array.from({ length: count }, (_, i) => i + 1)
  if (!String(text || '').trim()) return all
  const on = new Set()
  for (const [, a, b] of String(text).matchAll(/(\d+)(?:\s*[-–]\s*(\d+))?/g)) {
    const from = Math.min(Number(a), Number(b || a)); const to = Math.max(Number(a), Number(b || a))
    for (const n of all) if (n >= from && n <= to) on.add(n)
  }
  return all.filter((n) => on.has(n))
}

// The pages on each printed side. 0 is an empty half.
export function sides(pages, layout) {
  if (layout !== 'two' && layout !== 'booklet') return pages.map((n) => [n])
  const list = [...pages]
  if (!list.length) return []
  while (list.length % (layout === 'two' ? 2 : 4)) list.push(0)
  if (layout === 'two') return Array.from({ length: list.length / 2 }, (_, i) => [list[i * 2], list[i * 2 + 1]])
  return Array.from({ length: list.length / 2 }, (_, i) => { const a = list[i]; const b = list[list.length - 1 - i]; return i % 2 ? [a, b] : [b, a] })
}

// Largest even scale that keeps a picture whole inside a box, and the room left at its sides.
export function fitIn(w, h, boxW, boxH) {
  const s = Math.min(boxW / w, boxH / h)
  return { s, x: (boxW - w * s) / 2, y: (boxH - h * s) / 2 }
}
