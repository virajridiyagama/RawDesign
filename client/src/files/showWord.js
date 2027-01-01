// Draws a Word file as pages on the screen, ready to be saved as a PDF by the browser. Loaded only when needed.
import { renderAsync } from 'docx-preview'
import { isFm } from '../../../shared/flow.js'
import { fmToUnicode } from '../fm.js'

const SINHALA = '"Noto Serif Sinhala", "Abhaya Libre", serif'
export async function showWord(bytes, box) {
  await renderAsync(bytes, box, box, { className: 'docx', inWrapper: false, useBase64URL: true, ignoreLastRenderedPageBreak: false, renderChanges: false, experimental: false })
  // Nothing in a file may lead the page somewhere by itself.
  box.querySelectorAll('script, iframe, object, embed').forEach((e) => e.remove())
  box.querySelectorAll('a[href]').forEach((a) => { if (/^(https?:|mailto:|#)/i.test(a.getAttribute('href'))) { a.target = '_blank'; a.rel = 'noreferrer' } else a.removeAttribute('href') })
  let fm = false
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); const found = []
  while (walk.nextNode()) { const n = walk.currentNode; if (n.data.trim() && !n.parentElement.closest('style') && isFm(getComputedStyle(n.parentElement).fontFamily)) found.push(n) }
  for (const n of found) { n.data = fmToUnicode(n.data); n.parentElement.style.fontFamily = SINHALA; fm = true }
  const first = box.querySelector('section.docx'); const css = first ? getComputedStyle(first) : null
  const mm = (v) => `${((parseFloat(v) || 0) * 25.4 / 96).toFixed(2)}mm`
  return { fm, page: first ? { w: mm(css.width), h: mm(css.minHeight), m: [css.paddingTop, css.paddingRight, css.paddingBottom, css.paddingLeft].map(mm) } : { w: '210mm', h: '297mm', m: ['20mm', '20mm', '20mm', '20mm'] } }
}

export async function printWord(box, { page }, name) {
  await document.fonts.ready
  const sheet = document.createElement('div'); sheet.className = 'print-word'; sheet.append(...[...box.childNodes].map((n) => n.cloneNode(true)))
  // The margins belong to the paper here, so text that runs on to another page keeps them too.
  const style = document.createElement('style')
  style.textContent = `@page { size: ${page.w} ${page.h}; margin: ${page.m.join(' ')}; }`
  document.body.append(style, sheet); document.body.classList.add('printing-word')
  const title = document.title; document.title = name
  try { await new Promise((r) => setTimeout(r, 300)); window.print() } finally { document.title = title; document.body.classList.remove('printing-word'); sheet.remove(); style.remove() }
}
