// A paper put together from the teacher's own question bank. No AI: it only chooses.
import { SECTION_TYPES } from './paper.js'

export const ORDER = ['mcq', 'tf', 'blank', 'match', 'short', 'structured', 'essay']
const fits = (x, { subject = '', grade = '', topics = [], level = '', answered = false }) => !x.whole && SECTION_TYPES[x.type] && (!subject || x.subject === subject) && (!grade || x.grade === grade) && (!topics.length || topics.includes(x.topic)) && (!level || x.level === level) && (!answered || x.answered)

// How many of each kind there are for what was asked.
export function available(list, filter) {
  const out = {}
  for (const x of list) if (fits(x, filter)) out[x.type] = (out[x.type] || 0) + 1
  return out
}

// The ids for the paper, kind by kind. The lessons take turns, and what was used least (then longest ago) comes first.
export function choose(list, filter, counts, random = Math.random) {
  const ids = []; const short = {}
  const kinds = [...new Set([...ORDER, ...Object.keys(counts)])].filter((k) => counts[k] > 0)
  for (const kind of kinds) {
    const lessons = new Map()
    for (const x of list.filter((q) => q.type === kind && fits(q, filter)).map((q) => ({ q, r: random() })).sort((a, b) => (a.q.used || 0) - (b.q.used || 0) || new Date(a.q.usedAt || 0) - new Date(b.q.usedAt || 0) || a.r - b.r)) {
      const k = x.q.topic || ''; if (!lessons.has(k)) lessons.set(k, []); lessons.get(k).push(x.q._id)
    }
    const piles = [...lessons.values()]; let n = 0
    while (n < counts[kind] && piles.some((p) => p.length)) for (const p of piles) if (p.length && n < counts[kind]) { ids.push(p.shift()); n++ }
    if (n < counts[kind]) short[kind] = counts[kind] - n
  }
  return { ids, short }
}
