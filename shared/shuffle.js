// A second paper from the same questions, in another order, so that neighbours cannot copy.
import { isChoice, normalizePaper } from './paper.js'

const said = (v) => String(v ?? '').trim()
// "All of the above", "None of these", "ඉහත සියල්ල", "මේ කිසිවක් නොවේ": always the last options.
const LAST = /සියල්ල|කිසිව[කත]|කිසිත්|කිසිදු|එකක්වත්|(?:ඉහත|මේ|මෙම)\s.*සියලු|\bnone\b|^all$|\b(?:all|neither|any)\b.*\b(?:above|these|them|those|options?|answers?|choices?|statements?|correct|true)\b/i
// Words that point at the options around them, and the names of options.
const AROUND = /ඉහත|\babove\b|\bpreceding\b/i
const NUMBERS = /\(\s*[1-9]\s*\)|^[1-9]\s*(?:,|&|සහ|හා|හෝ|and\b|or\b)\s*[1-9]\b/i
const LETTERS = /\(\s*[A-Ea-eඅ-ඌ]\s*\)|(?<![\p{L}\p{M}])[A-Eඅ-ඌ]\s*(?:,|&|සහ|හා|හෝ|and\b|or\b|පමණ|only\b)/u
const NAMES = /\(\s*[1-9A-Ea-eඅ-ඌ]\s*\)|\b(?:options?|answers?)\s*\(?[1-9A-E]\b|(?:පිළිතුර|වරණය|විකල්පය)\s*\(?[1-9A-E]\b/i
// A question that leans on the one before it, and one that names others by number.
const LEANS = /(?:ඉහත|පෙර|කලින්)\s*(?:සඳහන්\s*|දැක්වෙන\s*|දී\s*ඇති\s*)?(?:ප්‍රශ්න|ගැටලු)|\b(?:previous|above|preceding|last)\s+(?:question|problem)/i
const LEANS_ON_PICTURE = /ඉහත\s*(?:සඳහන්\s*|දැක්වෙන\s*|දී\s*ඇති\s*)?(?:රූප|සටහන|වගුව|ප්‍රස්තාර|පරිපථ|ඡේද|දත්ත)|\babove\s+(?:figure|diagram|table|graph|circuit|picture|passage|data)|\b(?:figure|diagram|table|graph|circuit|passage|data)\s+above\b/i
const NAMES_QUESTIONS = /ප්‍රශ්න(?:ය|යේ|යට|යෙහි|වල|වලට)?\s*(?:අංක)?\s*\(?\d|(?:අංක\s*)?\d+\s*(?:සිට|,|සහ|හා|-|–|වන|වැනි)[^.?]{0,20}ප්‍රශ්න|\b(?:questions?|q|nos?)\.?\s*\d/i

const mix = (list, rnd) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [a[i], a[k]] = [a[k], a[i]] } return a }
const changed = (list, rnd) => { let a = list; for (let i = 0; i < 20 && a.every((x, k) => x === list[k]); i++) a = mix(list, rnd); return a }

// The new order of the options as their old places, or null when they must stay as they are.
function optionOrder(q, rnd) {
  const all = q.options.map((_, i) => i)
  const last = all.filter((i) => LAST.test(said(q.options[i])))
  const free = all.filter((i) => !last.includes(i))
  const asked = [q.text, ...(q.statements || [])].map(said).join('\n')
  const named = Boolean(q.statements?.some(said)) || LETTERS.test(asked) || /(?:^|\n)\s*[A-E][.)]/.test(asked)
  // An option about other options, or an explanation that calls them by number, is right only in this order.
  if (free.some((i) => { const o = said(q.options[i]); return AROUND.test(o) || NUMBERS.test(o) || (!named && LETTERS.test(o)) })) return null
  if (NAMES.test([q.ans, q.note, ...(q.points || []).map((p) => p.text)].map(said).join('\n'))) return null
  return free.length < 2 ? null : [...changed(free, rnd), ...last]
}

function shuffledQuestion(q, rnd, fixed) {
  const order = optionOrder(q, rnd)
  if (!order) { if (q.options.length > 1) fixed.push(q.id); return q }
  const correct = order.indexOf(Number(q.correct) - 1) + 1
  return { ...q, options: order.map((i) => q.options[i]), ...(q.optionImages && { optionImages: order.map((i) => q.optionImages[i] || null) }), correct: correct || null }
}

// Mixes the questions of each multiple choice part, and the options of each MCQ. The answers move with them, so the marking scheme is right.
// `fixed` are questions whose options had to stay, `still` the parts whose questions had to.
export function shuffledPaper(paper, rnd = Math.random) {
  const fixed = []; const still = []
  const named = paper.sections.some((s) => [s.title, s.passage, ...s.questions.map((q) => q.text)].some((x) => NAMES_QUESTIONS.test(said(x))))
  const sections = paper.sections.map((s) => {
    if (!isChoice(s.type)) return s
    const list = s.type === 'mcq' ? s.questions.map((q) => shuffledQuestion(q, rnd, fixed)) : s.questions
    // Questions that lean on the one before travel together with it.
    const groups = []
    for (const q of list) { const words = [q.text, ...(q.statements || [])].map(said).join('\n'); if (groups.length && (LEANS.test(words) || (!q.image && LEANS_ON_PICTURE.test(words)))) groups.at(-1).push(q); else groups.push([q]) }
    if (named) { if (list.length > 1) still.push(s.id); return { ...s, questions: list } }
    // A page still begins where it did.
    return { ...s, questions: changed(groups, rnd).flat().map((q, i) => ({ ...q, newPage: s.questions[i].newPage })) }
  })
  return { paper: { ...paper, sections }, fixed, still }
}

const withLetter = (text, letter) => `${said(text).replace(/\s*[–-]?\s*Paper [AB]$/, '')} – Paper ${letter}`.replace(/^ – /, '')
export const canShuffle = (paper) => paper.sections.some((s) => isChoice(s.type) && (s.questions.length > 1 || (s.type === 'mcq' && s.questions[0]?.options.length > 1)))
// The paper marked A, and its other half marked B.
export function abPapers(data, title, rnd) {
  const paper = normalizePaper(data)
  const mark = (p, letter) => ({ ...p, header: { ...p.header, exam: withLetter(p.header.exam, letter) } })
  const b = shuffledPaper(paper, rnd)
  return { a: mark(paper, 'A'), b: { title: title ? withLetter(title, 'B').slice(0, 160) : '', data: mark(b.paper, 'B') }, fixed: b.fixed, still: b.still }
}
