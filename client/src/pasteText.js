// Text copied from a web page (ChatGPT, Gemini) loses its list numbers and its formulas in the plain copy.
// Both are still in the HTML copy, so that is read instead when it has any.
const LETTERS = 'abcdefghijklmnopqrstuvwxyz'
const ROMANS = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x']
const BLOCK = new Set(['P', 'DIV', 'LI', 'UL', 'OL', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TR', 'TABLE', 'BLOCKQUOTE', 'SECTION', 'ARTICLE', 'PRE', 'HR'])

function walk(node, out, pre) {
  if (node.nodeType === 3) { out.push(pre ? node.data : node.data.replace(/\s+/g, ' ')); return }
  if (node.nodeType !== 1 || ['SCRIPT', 'STYLE', 'BUTTON', 'SVG'].includes(node.nodeName.toUpperCase())) return
  const tex = node.matches('.katex, .katex-display, mjx-container, math') && (node.querySelector('annotation[encoding="application/x-tex"]')?.textContent || node.getAttribute('data-math'))
  const math = tex || node.getAttribute('data-math')
  if (math) { out.push(' $' + math.trim().replace(/\s+/g, ' ') + '$ '); return }
  const tag = node.nodeName
  if (tag === 'BR') { out.push('\n'); return }
  if (BLOCK.has(tag)) out.push('\n')
  if (tag === 'LI') {
    const list = node.parentElement
    if (list?.nodeName === 'OL') {
      const n = Number(node.getAttribute('value')) || (Number(list.getAttribute('start')) || 1) + [...list.children].filter((x) => x.nodeName === 'LI').indexOf(node)
      const type = list.getAttribute('type')
      out.push(type === 'A' ? LETTERS[n - 1].toUpperCase() + '. ' : type === 'a' ? `(${LETTERS[n - 1]}) ` : type === 'i' ? `(${ROMANS[n - 1]}) ` : n + '. ')
    } else out.push('- ')
  }
  node.childNodes.forEach((x) => walk(x, out, pre || tag === 'PRE'))
  if (tag === 'TD' || tag === 'TH') out.push(' ')
  if (BLOCK.has(tag)) out.push('\n')
}

export function textFrom(data) {
  const plain = data?.getData('text/plain') || ''
  const html = data?.getData('text/html') || ''
  // Word writes its numbers into the plain copy itself.
  if (!/<ol|katex|data-math|<mjx/i.test(html) || /urn:schemas-microsoft-com:office/i.test(html)) return plain
  const out = []
  walk(new DOMParser().parseFromString(html, 'text/html').body, out, false)
  // A list item often holds a paragraph: its number belongs on the same line.
  return out.join('').replace(/[ \t]+\n/g, '\n').replace(/^([ \t]*(?:\d+\.|-|[A-Z]\.|\([a-z]+\))) *\n+/gm, '$1 ').replace(/\n{3,}/g, '\n\n').trim() || plain
}
