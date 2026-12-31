// Papers written elsewhere (ChatGPT, Gemini, Word): the request a teacher gives the AI, and the reader of what comes back.
import { SECTION_TYPES, newSection, uid } from './paper.js'

export const KINDS = { mcq: 'MCQ', short: 'SHORT ANSWER', structured: 'STRUCTURED', essay: 'ESSAY', blank: 'FILL IN THE BLANKS', tf: 'TRUE OR FALSE' }
const one = (v) => String(v || '').replace(/\s+/g, ' ').trim()

const EXAMPLES = {
  mcq: (n) => `1. Question text\n${Array.from({ length: n }, (_, i) => `(${i + 1}) option`).join('\n')}\nAnswer: 2\nReason: one short sentence`,
  short: () => '1. Question text [2]\nAnswer: the answer',
  structured: () => '1. Introduction of the question [10]\n(a) First part [4]\n(i) A smaller part [2]\nAnswer: the answer\n(ii) Another smaller part [2]\nAnswer: the answer\n(b) Second part [6]\nAnswer: the answer',
  essay: () => '1. Question text [10]\n(a) First part [4]\nAnswer: the answer\n(b) Second part [6]\nAnswer: the answer',
  blank: () => '1. A sentence with ________ in it.\nAnswer: the missing word',
  tf: () => '1. A statement.\nAnswer: True',
}

// What the teacher copies into the AI. mode 'new' asks for new questions, 'scan' for the text of attached pictures.
export function aiRequest({ mode, subject, grade, topic, lang, level, options = 4, counts = {} }) {
  const scan = mode === 'scan'
  const kinds = Object.keys(KINDS).filter((k) => scan || counts[k] > 0)
  const language = lang === 'en' ? 'English' : 'Sinhala (සිංහල), using the terms of the Sri Lankan school textbooks'
  const about = [subject && `Subject: ${one(subject)}`, grade && `Grade: ${one(grade)}`, topic && `Lesson or topic: ${one(topic)}`].filter(Boolean)
  return [
    scan ? 'Copy the question paper in the attached pictures or PDF as text. Keep the wording, the order and the language exactly as they are. Do not add, correct or leave out any question. Where something cannot be read, write [?].'
      : 'You are helping a teacher in Sri Lanka write a question paper that fits the local school syllabus.',
    ...about,
    ...(scan ? [] : [
      `Write in ${language}.`,
      ...(level ? [`Difficulty: ${level === 'mixed' ? 'a mix of easy, medium and hard' : level}.`] : []),
      `Write exactly: ${kinds.map((k) => `${counts[k]} ${KINDS[k]}`).join(', ')}.`,
      'Do not repeat a question. Check every answer, and make sure only one MCQ option is correct. The marks of the parts must add up to the marks of the question.',
    ]),
    '',
    'Give the whole paper inside ONE code block, as plain text, in exactly the layout below. No tables, no bold, nothing else inside it.',
    '- Start each kind of question with its === line. Number the questions from 1 in each kind.',
    '- Write marks at the end of the line in square brackets, like [2].',
    scan ? '- Write an "Answer:" line only where the answer is printed in the paper.' : '- Give an "Answer:" line for every question and every part.',
    '- Write maths and chemical formulas between dollar signs: $x^{2}$, $\\frac{1}{2}$, $\\sqrt{3}$, $H_{2}SO_{4}$.',
    '- Where a diagram is needed, write [DIAGRAM: what it shows].',
    ...(scan ? ['- Use only the kinds that are in the paper.'] : []),
    '',
    ...(scan ? ['TITLE: name of the exam', 'SUBJECT: subject', 'GRADE: grade', 'TIME: time allowed', ''] : []),
    ...kinds.flatMap((k) => [`=== ${KINDS[k]} ===`, EXAMPLES[k](options), '']),
  ].join('\n').trim()
}

// ---- reading ----
const TYPE_WORDS = [
  ['tf', 'true\\s*(?:\\/|or|and|-)?\\s*false|(?:හරි|සත්‍ය|නිවැරදි)\\s*[/-]?\\s*(?:හෝ\\s*)?(?:වැරදි|අසත්‍ය)'],
  ['blank', 'fill\\s+in\\s+the\\s+blanks?|fill\\s+the\\s+blanks?|blanks?|හිස්\\s*තැන්(?:\\s*පුරවන්න)?'],
  ['structured', 'structured(?:\\s+essay)?|ව්‍යුහගත(?:\\s+රචනා)?'],
  ['essay', 'essays?|රචනා'],
  ['short', 'short(?:\\s*-?\\s*answers?)?|කෙටි\\s*(?:පිළිතුරු|ප්‍රශ්න)'],
  ['mcq', 'mcqs?|multiple\\s*-?\\s*choice|බහුවරණ'],
  ['key', '(?:answers?|answer\\s+key|marking\\s+scheme|පිළිතුරු(?:\\s*පත්‍රය)?|උත්තර)'],
]
const TAIL = '(?:\\s*(?:questions?|type|answers?|key|ප්‍රශ්න|පිළිතුරු|කොටස))*'
const LETTER = '(?:(?:පළමු|පළමුවන|දෙවන|දෙවැනි|තෙවන|තුන්වන|සිව්වන)\\s*)?(?:part|section|කොටස)?\\s*(?:[A-Z]|[IVX]+|\\d{1,2})?\\s*(?:කොටස)?\\s*[-:–—.)]*\\s*'
const MARKED = TYPE_WORDS.map(([k, w]) => [k, new RegExp(`^${LETTER}(?:${w})${TAIL}\\s*(?:[-:–—|]+\\s*(.*))?$`, 'i')])
// Any line made of = signs starts a part, but ordinary words do so only when there is nothing else on the line.
function heading(line) {
  const strong = line.match(/^={2,}\s*(.*?)\s*=*$/)
  const words = (strong ? strong[1] : line).replace(/\s*\(\s*\d+\s*(?:questions?|marks?)?\s*\)\s*$/i, '')
  for (const [type, rule] of MARKED) { const m = words.match(rule) || (words.match(/\)$/) && words.replace(/\s*\([^()]*\)$/, '').match(rule)); if (m && (strong || !m[1])) return { type, title: strong ? one(m[1]) : '' } }
  return strong && strong[1] ? { type: '', title: strong[1] } : null
}
const INFO = [['exam', 'title|exam|විභාගය'], ['subject', 'subject|විෂය'], ['grade', 'grade|class|ශ්‍රේණිය'], ['time', 'time(?:\\s+allowed)?|duration|කාලය'], ['topic', 'topic|lesson(?:\\s+or\\s+topic)?|පාඩම']].map(([k, w]) => [k, new RegExp(`^(?:${w})\\s*[:：]\\s*(.+)$`, 'i')])
const ANSWER = /^(?:(?:නිවැරදි|ආදර්ශ|correct|model)\s+)?(?:පිළිතුරු?|උත්තරය?|answers?|ans)(?:\s+වන්නේ)?\s*(?:[:：.–-]+\s*(.*)|(\(?[1-9A-Ea-e][).]?))$/i
const REASON = /^(?:reason|explanation|හේතුව|පැහැදිලි\s*කිරීම)\s*[:：–-]+\s*(.*)$/i
const NAMED = /^(?:question|ප්‍රශ්නය|ප්‍රශ්න\s*අංකය?)\s*[:.-]?\s*(\d{1,3})\s*(?:[:.)–-]+\s*(.*))?$/i
const QUESTION = /^(?:(?:question|q|ප්‍රශ්නය|ප්‍රශ්න)\.?\s*)?(\d{1,3})\s*[.)](?!\d)\s*(.*)$/i
const PART = /^\(?([a-hj-uw-z])[.)]\s+(.*)$/
const SUB = /^\(?(i{1,3}|iv|vi{0,3}|ix|x|xi{0,2})[.)]\s+(.*)$/
const ITEM = /^\(?(I{1,3}|IV|VI{0,3}|IX|X)[.)]\s+(.*)$/
const MARKS = /\s*(?:\[\s*(?:(?:marks?|ලකුණු)\s*[:-]?\s*)?(\d{1,3}(?:\.\d)?)\s*(?:marks?|ලකුණු|m)?\s*\]|\(\s*(?:(?:marks?|ලකුණු)\s*[:-]?\s*(\d{1,3}(?:\.\d)?)|(\d{1,3}(?:\.\d)?)\s*(?:marks?|ලකුණු))\s*\))\s*$/i

function takeMarks(text) {
  const m = text.match(MARKS)
  return m ? [text.slice(0, m.index).trim(), m[1] || m[2] || m[3]] : [text, '']
}

// The LaTeX an AI writes, turned into the smaller set the paper can draw.
const latex = (s) => s
  .replace(/\\(?:text|mathrm|textrm|mathbf|textbf|operatorname|mathit|rm)\s*\{([^{}]*)\}/g, (_, x) => (/["_^\\]/.test(x) ? x : `"${x}"`))
  .replace(/\\ce\{([^{}]*)\}/g, (_, x) => `\\ce{${x.replace(/<=>|<->/g, '\\rightleftharpoons ').replace(/->/g, '\\to ').replace(/([A-Za-z)\]])(\d+)/g, '$1_{$2}')}}`)
  .replace(/\\[dt]frac/g, '\\frac').replace(/\\(?:left|right|displaystyle|limits|big|Big)(?![A-Za-z])/g, '')
  .replace(/\^\s*\{?\\circ\}?/g, '\\degree ').replace(/\\circ(?![A-Za-z])/g, '\\degree ')
  .replace(/\\(?:rightarrow|longrightarrow|Rightarrow|implies)(?![A-Za-z])/g, '\\to ').replace(/\\le(?![A-Za-z])/g, '\\leq').replace(/\\ge(?![A-Za-z])/g, '\\geq').replace(/\\ne(?![A-Za-z])/g, '\\neq')
  .replace(/\\(?:ldots|dots|cdots)(?![A-Za-z])/g, '…').replace(/\\(?:quad|qquad)(?![A-Za-z])/g, ' ').replace(/\\[,;:! ]/g, ' ').replace(/\\([%&#{}])/g, '$1')
// Sinhala letters used for options and parts: (අ) (ආ) (ඇ) (ඈ) (ඉ).
const SI = 'අආඇඈඉඊඋඌ'
const roman = (x) => 'abcdefgh'[SI.indexOf(x)]
const letters = (s) => s.replace(new RegExp(`(^|\\s)\\(([${SI}])\\)\\s*`, 'g'), (_, a, x) => `${a}(${roman(x)}) `).replace(new RegExp(`^([${SI}])(?:\\)|\\.(?=\\s*(?!පො|\\S\\s?\\.)))\\s*`), (_, x) => `(${roman(x)}) `).replace(new RegExp(`((?:පිළිතුරු?|උත්තරය?)(?:\\s+වන්නේ)?\\s*[:：.–-]*\\s*)\\(?([${SI}])(?=[).\\s]|$)\\)?`), (_, a, x) => `${a}(${roman(x)})`)
// Marks an AI likes to put in front of a line.
const DRESS = /^(?:(?:\p{Extended_Pictographic}|[🔹🔸▪•●○◦➤►])\ufe0f?\s*)+(?=\S)/u
const LABEL = /^[-*•]\s+(?=(?:\*\*)?(?:\(?[1-9A-Ea-e][).]\s|\([1-9A-Ea-eඅ-ඌ]\)|[අ-ඌ]\)|පිළිතුර|නිවැරදි|හේතුව|answer|reason|explanation|question|ප්‍රශ්නය))/i
function clean(text) {
  let t = String(text ?? '').replace(/\r\n?/g, '\n').replace(/[\u200b\ufeff\u2060]/g, '').replace(/\u00a0/g, ' ').replace(/(\d)\ufe0f?\u20e3/g, '$1.')
  // Only what is inside the code block, when the questions are in one. The rest is the AI talking.
  const boxed = [...t.matchAll(/```[^\n]*\n([\s\S]*?)(?:```|$)/g)].map((m) => m[1]).join('\n')
  if (/^\s*\d{1,3}\s*[.)]/m.test(boxed)) t = boxed
  t = t.replace(/```.*/g, '').replace(/\\\(\s*(.*?)\s*\\\)/g, (_, x) => `$${x}$`).replace(/\\\[\s*([\s\S]*?)\s*\\\]/g, (_, x) => `$${one(x)}$`).replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, x) => `$${one(x)}$`)
  return t.split('\n').map((line) => line.split(/(\$[^$]+\$)/).map((x, i) => (i % 2 ? latex(x) : x.replace(/\\([.()[\]_*#+\-=])/g, '$1'))).join('').trim()
    .replace(/^(?:#{1,6}|>)\s+/, '').replace(DRESS, (x) => (/^[✓✔✗✘]/.test(x) ? x : '')).replace(LABEL, '').replace(/^\*\*(.+?)\*\*/, '$1').replace(/^\*([^*\s][^*]*?)\*(?!\*)/, '$1').replace(/^__(.+?)__$/, '$1')).map((x) => letters(x.trim())).filter((x) => x && !/^(?:[-*_]{3,}|\|[\s:|-]+\|)$/.test(x))
}

const number = (x) => (/\d/.test(x) ? Number(x) : x.toUpperCase().charCodeAt(0) - 64)
// "(1) a (2) b" or "A. a" to its answers, or null. Brackets inside an answer are left alone.
function choices(line, already, letters) {
  const mark = letters ? '\\(?([1-9A-Ea-e])[.)]' : '\\(([1-9A-E])\\)|([A-E])[.)](?=\\s)'
  const found = [...line.matchAll(new RegExp(`(?:^|\\s)(?:${mark})\\s*`, 'g'))].filter((m) => (line.slice(0, m.index).split('$').length - 1) % 2 === 0)
  if (!found.length || found[0].index) return null
  const kept = []
  for (const m of found) if (number(m[1] || m[2]) === already + kept.length + 1) kept.push(m)
  if (!kept.length || kept[0] !== found[0]) return null
  return kept.map((m, i) => line.slice(m.index + m[0].length, kept[i + 1]?.index).trim())
}
// Options or parts written on the line of the question itself. Two of them are enough only when nothing else can be meant.
export function inline(words, mcq, two) {
  for (const [mark, lower] of [['\\(([1-9])\\)'], ['\\(([A-E])\\)|([A-E])[.)](?=\\s)'], ['([1-9])\\)(?=\\s)'], ['\\(([a-e])\\)|([a-e])\\)(?=\\s)', true]]) {
    const found = [...words.matchAll(new RegExp(`\\s(?:${mark})\\s*`, 'g'))].filter((m) => (words.slice(0, m.index).split('$').length - 1) % 2 === 0)
    const from = found.findIndex((m) => number(m[1] || m[2]) === 1)
    if (from < 0) continue
    const kept = []
    for (const m of found.slice(from)) if (number(m[1] || m[2]) === kept.length + 1) kept.push(m)
    const items = kept.map((m, i) => words.slice(m.index + m[0].length, kept[i + 1]?.index).trim())
    if (items.length >= (two && (!lower || mcq) ? 2 : 3) && items.every((x) => /[\p{L}\p{N}]/u.test(x))) return { text: words.slice(0, kept[0].index).trim(), items, parts: Boolean(lower) && !mcq }
  }
  return null
}

// ---- answers ----
const same = (a, b) => one(a).replace(/[.\s]+$/, '').toLowerCase() === one(b).replace(/[.\s]+$/, '').toLowerCase()
// Which option a written answer means, or null when that is not certain. Nothing is ever guessed here.
export function resolve(value, options) {
  const v = one(value)
  if (!v || !options.length) return null
  const texts = options.flatMap((o, i) => (one(o) && same(o, v) ? [i + 1] : []))
  const label = v.match(/^\(?([1-9A-Ea-e])[).]*$/)
  if (label) {
    const to = number(label[1])
    if (to <= options.length) return { to, ...(texts.length && !texts.includes(to) && { maybe: true }) }
    return texts.length === 1 ? { to: texts[0] } : null
  }
  if (texts.length === 1) return { to: texts[0] }
  const m = v.match(/^(?:\(([1-9A-Ea-e])\)|([1-9A-Ea-e])(?:\)|[.:](?=\s)))\s*(.+)$/) || v.match(/^([A-Ea-e])()\s*[–-]\s*(.+)$/) || v.match(/^([1-9A-Ea-e])()\s+\((.+)\)$/)
  const near = m || v.match(/^([1-9A-Ea-e])()\s*[–-]?\s*(.+)$/)
  if (!near) return null
  const to = number(near[1] || near[2]); const rest = near[3].replace(/^[\s:–-]+/, '')
  if (to > options.length) return null
  if (same(rest.replace(/^\((.*)\)$/, '$1'), options[to - 1])) return { to }
  // "2, 3" and "B and C" name two; "3 kg" may be a value; "B) Joule" may be another option.
  if (!m || options.some((o) => one(o) && same(o, rest)) || /^(?:[,&/;]|and\b|or\b|සහ|හා|හෝ)|^\(?[1-9A-Ea-e][).]?$/i.test(rest)) return null
  return { to, reason: rest }
}

// ✓, ✗ or nothing, from the first word of an answer.
export const truth = (v) => (/^(?:true|t|හරි|නිවැරදි|සත්‍ය|✓|✔)(?![\p{L}\p{M}])/iu.test(one(v)) ? '✓' : /^(?:false|f|වැරදි|අසත්‍ය|✗|✘|x|×)(?![\p{L}\p{M}])/iu.test(one(v)) ? '✗' : '')
const TRUTH = 'true|false|t|f|හරි|වැරදි|නිවැරදි|සත්‍ය|අසත්‍ය|[✓✔✗✘]'
const ASK = '(?:(?:question|q|ප්‍රශ්නය|ප්‍රශ්න)\\.?\\s*)?'
const PAIR = new RegExp(`${ASK}\\(?(\\d{1,3})\\)?(?:\\s*(?:[.):=–—-]+|→|⇒|➡|->|=>)\\s*\\(?([1-9A-Ea-e]|${TRUTH})\\)?|\\s*\\(([1-9])\\)|\\s*\\(?([A-Ea-e])\\)?)(?=$|[\\s,;|.)])`, 'iy')
const LONE = new RegExp(`^${ASK}\\(?(\\d{1,3})\\)?\\s+([1-9])$`, 'i')
// One line of a list of answers: "1-3, 2-1", "1. ආ 2. ඇ". Null when the line is something else.
function parseKey(line) {
  const text = line.replace(new RegExp(`(?<![\\u0D80-\\u0DFF\\u200d])([${SI}])(?![\\u0D80-\\u0DFF\\u200d])`, 'g'), (_, x) => roman(x))
  const pairs = []; const bad = []
  for (const piece of text.split(/[,;|\n]/).map((x) => x.trim()).filter(Boolean)) {
    const n = piece.match(new RegExp('^' + ASK + '\\(?(\\d{1,3})(?!\\d)', 'i'))
    if (!n) return null
    const lone = piece.match(LONE); const got = []
    let at = 0
    if (lone) got.push([Number(lone[1]), lone[2]])
    else while (at < piece.length) {
      const gap = piece.slice(at).match(/^[\s.)]+/); if (gap) at += gap[0].length
      if (at >= piece.length) break
      PAIR.lastIndex = at
      const m = PAIR.exec(piece)
      if (!m) { got.length = 0; break }
      got.push([Number(m[1]), m[2] || m[3] || m[4]]); at = PAIR.lastIndex
    }
    if (got.length) pairs.push(...got); else bad.push({ n: Number(n[1]), raw: piece })
  }
  return pairs.length ? { pairs, bad } : null
}
// Options written (a) (b) (c) under a question nobody called structured.
const loose = (x) => x.loose ?? (x.parts?.length > 1 && !['structured', 'essay'].includes(x.type) && x.parts.every((p) => !p.subs?.length && !p.marks && !p.ans && !p.roman))

// Puts a list of answers beside the questions with the same numbers.
// list: [{ n, type, options, parts, correct, ans }]. Gives what to set, and a warning for everything left alone.
export function matchKey(list, text) {
  const found = new Map(); const warnings = []; const twice = new Set()
  const note = (k, n, raw) => warnings.push({ k, ...(n && { n }), raw })
  const put = (x, value, raw) => {
    if (twice.has(x)) return
    const old = found.get(x)
    if (old && (old.to !== value.to || (value.to === undefined && old.text !== value.text))) { found.delete(x); twice.add(x); return note('twice', x.n, raw) }
    found.set(x, { x, ...value })
    if (value.maybe && !old) note('maybe', x.n, raw)
  }
  const choice = (x) => x.options?.length > 0
  const only = (cands, n, raw) => { if (cands.length > 1) note('many', n, raw); return cands.length === 1 ? cands[0] : null }
  let open = null
  for (const line of Array.isArray(text) ? text : clean(text)) {
    const body = line.replace(/\*\*/g, '').replace(KEYWORD, '').trim()
    if (!body) continue
    const key = parseKey(body)
    if (key) {
      open = null
      key.bad.forEach((b) => note('unclear', b.n, b.raw))
      for (const [n, v] of key.pairs) {
        const raw = `${n} – ${v}`; const all = list.filter((x) => x.n === n)
        if (!all.length) { note('unknown', n, raw); continue }
        const label = /^[1-9A-E]$/i.test(v)
        const first = label ? all.filter((x) => choice(x) || loose(x)) : all.filter((x) => x.type === 'tf')
        const x = only(first.length ? first : all, n, raw)
        if (!x) continue
        if (choice(x) || (loose(x) && /^[A-E]$/i.test(v))) {
          const options = choice(x) ? x.options : x.parts.map((p) => p.text)
          const r = label && resolve(v, options)
          if (r) put(x, { ...r, ...(!choice(x) && { convert: true }) }, raw); else note(label ? 'range' : 'unclear', n, raw)
        } else if (x.parts?.length || (x.type === 'tf' && label)) note('unclear', n, raw)
        else put(x, { text: v }, raw)
      }
      continue
    }
    const m = body.match(NAMED) || body.match(QUESTION) || body.match(/^(\d{1,3})\s*[–:=→-]+\s*(.+)$/)
    if (!m) { if (open) open.text += '\n' + body; else note('unclear', 0, body); continue }
    open = null
    const n = Number(m[1]); const words = (m[2] || '').trim(); const all = list.filter((x) => x.n === n)
    if (!all.length) { note('unknown', n, body); continue }
    const mcqs = all.filter(choice); const rest = all.filter((x) => !choice(x))
    const r = mcqs.length === 1 && resolve(words, mcqs[0].options)
    if (r) put(mcqs[0], r, body)
    else if (!rest.length) note(mcqs.length > 1 ? 'many' : 'unclear', n, body)
    else { const x = only(rest, n, body); if (x && words) { put(x, { text: words }, body); open = found.get(x) || null } else if (x) note('unclear', n, body) }
  }
  return { set: [...found.values()], warnings }
}
const KEYWORD = /^(?:(?:නිවැරදි|correct|model)\s+)?(?:answers?(?:\s+keys?)?|ans|marking\s+scheme|පිළිතුරු\s*පත්‍රය|පිළිතුරු?|උත්තරය?)(?![\p{L}\p{M}])\s*[:：=–-]*\s*/iu

// An empty part of the paper for questions of this kind.
export function sectionFor(type, lang) {
  const s = { ...newSection(type, lang), questions: [] }
  // The usual words for essays ask for four of them, which may not fit what was written.
  if (type === 'essay') s.title = lang === 'en' ? 'Answer all questions.' : 'සියලුම ප්‍රශ්නවලට පිළිතුරු සපයන්න.'
  return s
}

// Turns the text into sections. `unread` holds the lines that could not be placed, so that nothing is lost in silence.
export function readPaper(text, lang = 'si') {
  const groups = []; const header = {}; const unread = []; const warnings = []; const keyLines = []
  let group = null; let q = null; let at = null; let mode = ''; let fresh = true; let last = 0
  const begin = (type, title) => { group = { type, title, list: [] }; groups.push(group); q = null; at = null; mode = ''; fresh = true }
  const all = () => groups.flatMap((g) => g.list)
  const isMcq = () => group?.type === 'mcq' || q?.options.length > 0
  const add = (x, k, line) => { x[k] = x[k] ? x[k] + '\n' + line : line }
  const giveAnswer = (value) => {
    if (isMcq()) {
      const r = resolve(value, q.options)
      if (r) { q.correct = r.to; if (r.reason) add(q, 'ans', r.reason); if (r.maybe) warnings.push({ k: 'maybe', n: q.n, raw: value }) }
      else if (value) { if (!/^\d[\d\s,;|.():=–-]+$/.test(value)) add(q, 'ans', value); warnings.push({ k: 'unclear', n: q.n, raw: value }) }
      mode = 'after'; return
    }
    mode = 'answer'
    if (value) add(at, 'ans', value)
  }

  // "(4) 9  Answer: 3" is two lines written as one.
  const lines = clean(text).flatMap((x) => { const m = x.match(/^(.*[(\s][1-9A-Ea-e][).]\s.*?)\s+((?:(?:නිවැරදි|correct)\s+)?(?:පිළිතුර|උත්තරය|answer|ans)\s*[:：=–-]+\s*\(?[1-9A-Ea-e]\)?\.?)$/i); return m ? [m[1], m[2]] : [x] })
  // "Answers: 1-3, 2-1" on one line, or a bare "1-3, 2-1, 3-4" that names the questions in order.
  const isList = (line, i) => {
    const known = (n) => all().some((x) => x.n === n)
    const word = line.match(KEYWORD); const rest = word ? line.slice(word[0].length) : line
    const key = q && parseKey(rest)
    if (!word) return Boolean(key && !key.bad.length && key.pairs.length > 2 && key.pairs.every(([n], k) => n === k + 1 && known(n)))
    if (key && key.pairs.length + key.bad.length > 1) return key.pairs.some(([n]) => known(n))
    // A single pair: "Answers 1. B", or a number that is plainly another question's.
    const plural = /^(?:answers|answer\s+key|පිළිතුරු)/i.test(line)
    if (key?.pairs.length === 1 && !key.bad.length && plural) { const [n, v] = key.pairs[0]; if (known(n) && (/\D/.test(v) || n !== last)) return true }
    const a = rest.match(QUESTION); const b = lines[i + 1]?.match(QUESTION)
    return Boolean(q && a && b && known(Number(a[1])) && known(Number(b[1])) && plural)
  }
  for (const [i, line] of lines.entries()) {
    if (group?.type !== 'key' && isList(line, i)) { begin('key', ''); mode = 'key'; keyLines.push(line); continue }
    const h = heading(line)
    // "Answer:" on its own belongs to the question above it. "Answers:" after an MCQ, or before a "1.", starts the list of answers.
    const own = h?.type === 'key' && q && ANSWER.test(line) && !(/^(?:answers|පිළිතුරු)/i.test(line) && (isMcq() || /^\(?1\)?\s*[.):–-]/.test(lines[i + 1])))
    if (h && !own && !(mode === 'answer' && !isMcq() && !/^=|කොටස|part|section|ප්‍රශ්න|questions?/i.test(line) && h.type !== 'key')) { begin(h.type, h.title); if (h.type === 'key') mode = 'key'; continue }
    if (!all().length && mode !== 'key') {
      const info = INFO.map(([k, rule]) => [k, line.match(rule)]).find(([, m]) => m)
      if (info) { header[info[0]] = one(info[1][1]).slice(0, 120); continue }
    }
    if (group?.type === 'key') {
      // The next number in turn, not in the list: the questions go on after their answers.
      const more = line.match(QUESTION)
      const before = groups.filter((g) => g.type !== 'key').at(-1)
      if (!(more && before && !parseKey(line) && Number(more[1]) === last + 1 && !all().some((x) => x.n === last + 1))) { keyLines.push(line); continue }
      begin(before.type === 'mcq' ? '' : before.type, '')
    }

    const named = line.match(NAMED)
    const start = named ? [named[0], named[1], named[2] || ''] : line.match(QUESTION)
    const next = start && Number(start[1])
    // "1." for the question and "1)" for its options.
    const sign = start && !named ? line.match(/^\D*\d+\s*([.)])/)?.[1] : ''
    if (sign && q && !q.parts.length && mode !== 'answer' && mode !== 'after' && q.sign && q.sign !== sign && next === q.options.length + 1 && (!group.type || group.type === 'mcq') && (sign === ')' || group.type === 'mcq')) { q.options.push(start[2]); mode = 'option'; continue }
    if (start && !(choices(line, q?.options.length || 0, false)) && (mode !== 'answer' || fresh || next === last + 1 || (next === 1 && last > 2))) {
      if (!group) begin('', '')
      const [words, marks] = group.type === 'mcq' ? [start[2], ''] : takeMarks(start[2])
      q = { id: uid(), n: next, sign, text: words, marks, options: [], parts: [], points: [], ans: '' }
      group.list.push(q); at = q; mode = 'text'; fresh = false; last = next
      // Statements in the question are followed by the real options on the next line.
      const after = lines[i + 1]
      const here = !group.type || group.type === 'mcq' || group.type === 'short'
      const found = here && !/^(?:\([1Aa]\)|[1Aa]\)|[Aa]\.)\s/.test(after || '') && inline(q.text, group.type === 'mcq', !after || QUESTION.test(after) || ANSWER.test(after) || isList(after, i + 1))
      if (found) {
        q.text = found.text
        if (found.parts) { q.parts = found.items.map((x) => { const [words, marks] = takeMarks(x); return { id: uid(), text: words, marks, ans: '', subs: [] } }); at = q.parts.at(-1) }
        else { q.options = found.items; mode = 'option' }
      }
      continue
    }
    if (!all().length && !header.grade) { const g = line.match(/(\d{1,2})\s*(?:වන|වැනි)?\s*ශ්‍රේණිය|grade\s*[:-]?\s*(\d{1,2})/i); if (g) {
        header.grade = g[1] ? `${g[1]} ශ්‍රේණිය` : `Grade ${g[2]}`
        // "Science – Grade 10": what is left of a short title is the subject.
        const rest = one(line.replace(g[0], ' ').replace(/ප්‍රශ්න\s*පත්‍රය?|question\s+paper|paper|විෂය\s*:?/gi, ' ').replace(/[–—|:,()\-]+/g, ' '))
        if (!header.subject && !all().length && !group && rest && rest.length <= 40 && rest.split(' ').length <= 4) { header.subject = rest; continue }
      } }
    if (!q) { if (group?.type && !group.title && line.length < 200) group.title = line; else unread.push(line); continue }

    const answer = line.match(ANSWER)
    if (answer) { giveAnswer(answer[1] || answer[2] || ''); continue }
    const reason = line.match(REASON)
    if (reason) { if (reason[1]) add(isMcq() ? q : at, 'ans', reason[1]); mode = 'answer'; continue }

    const free = !group.type || group.type === 'mcq' || group.type === 'short'
    if (free && !q.parts.length && mode !== 'answer') {
      const list = choices(line, q.options.length, group.type === 'mcq')
      if (list) { q.options.push(...list); mode = 'option'; continue }
    }
    if (group.type !== 'mcq' && !q.options.length) {
      const part = q.parts.at(-1); const sub = part?.subs.at(-1)
      const small = line.match(SUB); const big = line.match(PART); const item = line.match(ITEM)
      const make = (words) => { const [t, marks] = takeMarks(words); return { id: uid(), text: t, marks, ans: '' } }
      if (item && sub) { at = { ...make(item[2]), lines: 0 }; sub.items.push(at); mode = 'text'; continue }
      if (small && part) { at = { ...make(small[2]), items: [] }; part.subs.push(at); mode = 'text'; continue }
      // Several on one line: (a) x (b) y (c) z.
      const row = big && mode !== 'answer' && choices(line, q.parts.length, true)
      if (row?.length > 1 && row.every((x) => /[\p{L}\p{N}]/u.test(x)) && (row.length > 2 || !/^\(?b[).]\s/.test(lines[i + 1] || ''))) { row.forEach((x) => { at = { ...make(x), subs: [] }; q.parts.push(at) }); mode = 'text'; continue }
      if (big && (mode !== 'answer' || big[1].charCodeAt(0) - 97 === q.parts.length)) { at = { ...make(big[2]), subs: [] }; q.parts.push(at); mode = 'text'; continue }
      if (small && !q.parts.length) { at = { ...make(small[2]), subs: [], roman: true }; q.parts.push(at); mode = 'text'; continue }
    }
    if (mode === 'answer') {
      const bullet = line.match(/^[-•*–]\s+(.*)$/)
      const [words, marks] = takeMarks(bullet ? bullet[1] : line)
      if (bullet && marks && at === q && !isMcq()) q.points.push({ id: uid(), text: words, marks })
      else add(isMcq() ? q : at, 'ans', line)
    } else if (mode === 'after') add(q, 'ans', line)
    else if (mode === 'option') q.options[q.options.length - 1] += ' ' + line
    else {
      const [words, marks] = at === q && isMcq() ? [line, ''] : takeMarks(line)
      if (marks && !at.marks) at.marks = marks
      if (words) add(at, 'text', marks && at.marks !== marks ? line : words)
    }
  }

  for (const g of groups) for (const x of g.list) {
    // Options written (a) (b) (c) look like parts until "Answer: b" comes after them.
    const [end, ...more] = (x.parts.at(-1)?.ans || '').split('\n')
    const bare = loose({ ...x, type: g.type, parts: x.parts.map((p, i) => (i === x.parts.length - 1 ? { ...p, ans: '' } : p)) })
    const r = bare && end && /^\(?[a-e](?:[).:]|\s*$)/i.test(end) && resolve(end, x.parts.map((p) => p.text))
    if (r) { Object.assign(x, { options: x.parts.map((p) => p.text), correct: r.to, parts: [], ans: [r.reason, ...more].filter(Boolean).join('\n') }) }
    // The right one may be ticked where it stands.
    if (x.options.length) {
      const tick = /\s*(?:✅|✔️?|✓|\((?:correct|නිවැරදි(?:යි)?)\))\s*$/i
      const at = x.options.findIndex((o) => tick.test(o))
      if (at >= 0) { if (x.correct && x.correct !== at + 1) { x.correct = undefined; warnings.push({ k: 'clash', n: x.n, raw: x.options[at] }) } else x.correct = at + 1; x.options = x.options.map((o) => o.replace(tick, '')) }
    }
  }

  // The list of answers, wherever it was.
  const origin = {}
  for (const g of groups) for (const x of g.list) { x.type = g.type; origin[x.id] = { n: x.n, loose: loose(x) } }
  const key = matchKey(all(), keyLines)
  warnings.push(...key.warnings)
  const turn = (x) => Object.assign(x, { options: x.parts.map((p) => p.text), parts: [] })
  for (const { x, to, text: words, reason, convert } of key.set) {
    if (convert) turn(x)
    if (to && x.correct && x.correct !== to) { x.correct = undefined; warnings.push({ k: 'clash', n: x.n, raw: String(to) }) }
    else if (to) { x.correct = to; if (reason) add(x, 'ans', reason) }
    else if (!x.ans) x.ans = words
    else if (!same(x.ans, words)) warnings.push({ k: 'kept', n: x.n, raw: words })
    // The others written the same way are of the same kind, answered or not.
    if (convert) for (const y of groups.find((g) => g.list.includes(x)).list) if (y !== x && loose(y) && y.parts.length === x.options.length && !key.set.some((s) => s.x === y)) turn(y)
  }

  // "(i)" straight under a question is a part of it; it was read that way above.
  const typeOf = (type, x) => {
    if (x.options.length) return 'mcq'
    if (x.parts.length) return type === 'essay' ? 'essay' : 'structured'
    if (type === 'mcq') return 'short'
    return type || (/_{3,}|\.{6,}/.test(x.text) ? 'blank' : 'short')
  }
  const build = (type, x) => {
    const base = { id: x.id, text: x.text, ...(x.marks && { marks: x.marks }), ...(x.ans && { ans: x.ans }), ...(x.points.length && { points: x.points }) }
    if (type === 'mcq') return { ...base, options: x.options, ...(x.correct && { correct: x.correct }) }
    if (type === 'short') return { ...base, lines: 2 }
    if (type === 'tf') { const ans = truth(x.ans); const note = ans ? x.ans.split('\n').slice(1).join('\n') : x.ans; return { ...base, ans, ...(note && { note }) } }
    if (type === 'structured' || type === 'essay') {
      const lines = type === 'structured' ? 2 : 0
      return { ...base, parts: x.parts.map((p) => ({ id: p.id, text: p.text, marks: p.marks, ans: p.ans, lines: p.subs.length ? 0 : lines, subs: p.subs.map((s) => ({ ...s, lines: s.items.length ? 0 : lines, items: s.items.map((t) => ({ ...t, lines })) })) })) }
    }
    return base
  }
  const sections = []
  for (const g of groups) {
    let open = null
    for (const x of g.list) {
      const type = typeOf(g.type, x)
      if (open?.type !== type) {
        open = sectionFor(type, lang)
        if (g.title && (type === g.type || !g.type)) open.title = g.title
        sections.push(open)
      }
      open.questions.push(build(type, x))
    }
  }
  const drawn = JSON.stringify(sections).match(/\[(?:DIAGRAM|FIGURE|IMAGE|රූපය|රූප සටහන)[^\]]*\]/gi)?.length || 0
  return { sections: sections.filter((s) => SECTION_TYPES[s.type]), header, unread, drawn, warnings, origin }
}
