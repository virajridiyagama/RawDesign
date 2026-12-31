// What the teacher does with questions that were read from pasted text, before they become a paper.
import { hasParts, isChoice, itemLabel, partLabel, subLabel, uid } from './paper.js'
import { inline, matchKey, resolve, sectionFor, truth } from './reader.js'

const said = (v) => String(v ?? '').trim()
const lines = (list) => list.filter((x) => said(x)).join('\n')
const inside = (x) => [...(x.subs || []).map((s, i) => [subLabel(i), s]), ...(x.items || []).map((t, i) => [itemLabel(i), t])]
const wordsOf = (x) => lines([x.text, ...inside(x).map(([k, y]) => `${k} ${wordsOf(y)}`)])
const answersOf = (x) => lines([x.ans, ...inside(x).filter(([, y]) => answersOf(y)).map(([k, y]) => `${k} ${answersOf(y)}`)])
const marked = (x) => (said(x.marks) ? ` [${said(x.marks)}]` : '')

// The same question written as another kind. No words are lost, and no answer is made up.
export function convert(q, from, to) {
  if (from === to) return q
  const { id, marks, points } = q
  const base = { id, ...(marks && { marks }), ...(points && { points }) }
  const parts = hasParts(from) ? q.parts : []
  const options = from === 'mcq' ? q.options : []
  const right = options[q.correct - 1] === undefined ? '' : `(${q.correct}) ${options[q.correct - 1]}`.trim()
  const ans = lines([right, from === 'tf' ? lines([q.ans, q.note]) : q.ans])
  const allAns = lines([ans, ...parts.filter(answersOf).map((p) => `${partLabel(q.parts.indexOf(p))} ${answersOf(p)}`)])

  if (hasParts(to)) {
    const room = to === 'structured' ? 2 : 0
    const part = (text, more) => ({ id: uid(), text, marks: '', ans: '', lines: room, subs: [], ...more })
    if (parts.length) return { ...base, text: q.text, ...(q.ans && { ans: q.ans }), parts: parts.map((p) => ({ ...p, lines: p.subs.length ? 0 : room, subs: p.subs.map((s) => ({ ...s, lines: s.items?.length ? 0 : room, items: (s.items || []).map((t) => ({ ...t, lines: room })) })) })) }
    const found = options.length ? { text: q.text, items: options } : inline(q.text, false, true) || { text: q.text, items: [] }
    return { ...base, text: found.text, ...(ans && { ans }), parts: found.items.map((x) => part(x)) }
  }
  if (to === 'mcq') {
    const found = parts.length ? { text: q.text, items: parts.map(wordsOf) } : inline(q.text, true, true) || { text: q.text, items: Array(4).fill('') }
    // Only an answer to the whole question can name an option. "(a) ..." is the answer of a part.
    const [first = '', ...rest] = ans.split('\n')
    const r = allAns === ans ? resolve(first, found.items) : null
    const sure = r && !r.maybe
    const why = sure ? lines([r.reason, ...rest]) : allAns
    return { ...base, text: found.text, options: found.items, ...(sure && { correct: r.to }), ...(why && { ans: why }) }
  }
  const text = lines([q.text, ...options.map((o, i) => `(${i + 1}) ${o}`), ...parts.map((p, i) => `${partLabel(i)} ${wordsOf(p)}${marked(p)}`)])
  if (to === 'tf') { const t = truth(ans); const note = t ? lines(ans.split('\n').slice(1)) : allAns; return { ...base, text, ans: t, ...(note && { note }) } }
  return { ...base, text, ...(allAns && { ans: allAns }), ...(to === 'short' && { lines: 2 }) }
}

// Neighbours that were one part of the paper become one again.
function joined(sections) {
  const out = []
  for (const s of sections) {
    if (!s.questions.length) continue
    const last = out.at(-1)
    if (last && last.type === s.type && last.title === s.title) out[out.length - 1] = { ...last, questions: [...last.questions, ...s.questions] }
    else out.push(s)
  }
  return out
}

// Changes the kind of one question and keeps its place in the paper. `known` is the question as it was when it last was of that kind.
export function changeType(sections, id, type, lang, known) {
  const at = sections.findIndex((s) => s.questions.some((q) => q.id === id))
  if (at < 0 || sections[at].type === type) return sections
  const s = sections[at]; const i = s.questions.findIndex((q) => q.id === id)
  const q = known || convert(s.questions[i], s.type, type)
  const before = i > 0 ? { ...s, questions: s.questions.slice(0, i) } : null
  const after = i < s.questions.length - 1 ? { ...s, id: before ? uid() : s.id, questions: s.questions.slice(i + 1) } : null
  const left = sections.slice(0, at); const right = sections.slice(at + 1)
  // It joins the part it now stands next to, when that is of the same kind.
  if (!before && left.at(-1)?.type === type) left[left.length - 1] = { ...left.at(-1), questions: [...left.at(-1).questions, q] }
  else if (!after && right[0]?.type === type) right[0] = { ...right[0], questions: [q, ...right[0].questions] }
  else left.push(...(before ? [before] : []), { ...sectionFor(type, lang), questions: [q] })
  if (before && !left.includes(before)) left.push(before)
  return joined([...left, ...(after ? [after] : []), ...right])
}

export const dropQuestion = (sections, id) => joined(sections.map((s) => ({ ...s, questions: s.questions.filter((q) => q.id !== id) })))
export const patchQuestion = (sections, id, change) => sections.map((s) => (s.questions.some((q) => q.id === id) ? { ...s, questions: s.questions.map((q) => (q.id === id ? { ...q, ...change } : q)) } : s))

// ---- a list of answers that comes later ----
// entries: [{ q, type, n, loose }]. Every row says what would be written, and `change` when another answer is there already.
export function readKey(entries, text) {
  const list = entries.map(({ q, type, n, loose }) => ({ q, type, n, loose: Boolean(loose), options: type === 'mcq' ? q.options : isChoice(type) ? Array(5).fill('') : [], parts: q.parts || [] }))
  const { set, warnings } = matchKey(list, text)
  const rows = []
  for (const { x, to, text: words, reason, convert: turn } of set) {
    const { q, type, n } = x
    if (to) { const from = (isChoice(type) && q.correct) || ''; rows.push({ id: q.id, n, to, from, ...(reason && { reason }), ...(turn && { convert: true }), change: Boolean(from) && from !== to, same: from === to }); continue }
    const value = type === 'tf' ? truth(words) : said(words)
    if (!value) { warnings.push({ k: 'unclear', n, raw: `${n} – ${words}` }); continue }
    const from = said(type === 'match' ? q.answer : q.ans)
    const equal = from.replace(/\s+/g, ' ').toLowerCase() === value.replace(/\s+/g, ' ').toLowerCase()
    rows.push({ id: q.id, n, text: value, from, change: Boolean(from) && !equal, same: equal })
  }
  return { rows, warnings }
}

// Writes those rows on the questions.
export function fillKey(sections, rows, lang) {
  let out = sections
  for (const r of rows) if (r.convert) out = changeType(out, r.id, 'mcq', lang)
  const by = new Map(rows.map((r) => [r.id, r]))
  return out.map((s) => ({ ...s, questions: s.questions.map((q) => {
    const r = by.get(q.id)
    if (!r || r.same) return q
    if (r.to) return { ...q, correct: r.to, ...(r.reason && !said(q.ans) && { ans: r.reason }) }
    return { ...q, [s.type === 'match' ? 'answer' : 'ans']: r.text }
  }) }))
}
