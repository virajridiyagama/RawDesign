// Paper model shared by the on-screen pages and the Word export.
import { parseRich, plain } from './rich.js'

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
export const uid = () => Math.random().toString(36).slice(2, 10)

// Words printed on the paper follow the paper's own language, not the language of the site.
export const WORDS = {
  si: { time: 'කාලය', marks: 'ලකුණු', name: 'නම', index: 'විභාග අංකය', instructions: 'උපදෙස් :', next: '[අනෙක් පිටුව බලන්න.', nextNo: '[{0} වැනි පිටුව බලන්න.', key: 'පිළිතුරු', question: 'ප්‍රශ්න අංකය', got: 'ලැබූ ලකුණු', total: 'එකතුව', among: 'ඉහත ප්‍රකාශ අතුරෙන්,', scheme: 'ලකුණු දීමේ පටිපාටිය', special: 'විශේෂ උපදෙස් :', each: 'එක් පිළිතුරකට ලකුණු {0} බැගින්', aim: 'අපේක්ෂණය', outcomes: 'ඉගෙනුම් පල', note: 'සැලකිය යුතුයි', why: 'පැහැදිලි කිරීම්', qno: 'ප්‍රශ්න අංකය', ans: 'පිළිතුර', part: 'කොටස', no: 'අංක', grade: 'ශ්‍රේණිය', subject: 'විෂය', important: 'වැදගත් :', examiner: 'පරීක්ෂකගේ ප්‍රයෝජනය සඳහා පමණි', final: 'අවසාන ලකුණු', digits: 'ඉලක්කමින්', letters: 'අකුරින්', sign: 'අත්සන', signers: ['උත්තර පත්‍ර පරීක්ෂක 1', 'උත්තර පත්‍ර පරීක්ෂක 2', 'ලකුණු පරීක්ෂා කළේ', 'අධීක්ෂණය කළේ'], rights: 'සියලු හිමිකම් ඇවිරිණි', by: 'සැකසුම', reading: 'අමතර කියවීම් කාලය', page: 'පිටුව {0} / {1}', luck: 'ඔබට ජය!', either: '{0} ප්‍රශ්නවලින් එකකට පමණක් පිළිතුරු සපයන්න.', or: ' හෝ ' },
  en: { time: 'Time', marks: 'Marks', name: 'Name', index: 'Index No.', instructions: 'Instructions:', next: '[See next page.', nextNo: '[See page {0}.', key: 'Answers', question: 'Question No.', got: 'Marks obtained', total: 'Total', among: 'Of the above statements,', scheme: 'Marking Scheme', special: 'Special instructions:', each: '{0} mark(s) for each answer', aim: 'Aim', outcomes: 'Learning outcomes', note: 'Note', why: 'Explanations', qno: 'Question No.', ans: 'Answer', part: 'Part', no: 'No.', grade: 'Grade', subject: 'Subject', important: 'Important:', examiner: "For Examiner's Use Only", final: 'Final Marks', digits: 'In numbers', letters: 'In words', sign: 'Signature', signers: ['Marking examiner 1', 'Marking examiner 2', 'Marks checked by', 'Supervised by'], rights: 'All rights reserved', by: 'Prepared by', reading: 'Extra reading time', page: 'Page {0} of {1}', luck: 'Good luck!', either: 'Answer only one of questions {0}.', or: ' or ' },
}
export const SECTION_TYPES = {
  mcq: { label: 'බහුවරණ', si: 'නිවැරදි හෝ ඉතාමත් ගැළපෙන පිළිතුර තෝරන්න.', en: 'Choose the correct or most appropriate answer.' },
  structured: { label: 'ව්‍යුහගත රචනා', si: 'සියලුම ප්‍රශ්නවලට පිළිතුරු මෙම පත්‍රයේම සපයන්න.', en: 'Answer all questions on this paper itself.' },
  essay: { label: 'රචනා', si: 'ප්‍රශ්න හතරකට පමණක් පිළිතුරු සපයන්න.', en: 'Answer four questions only.' },
  short: { label: 'කෙටි පිළිතුරු', si: 'පහත ප්‍රශ්නවලට පිළිතුරු ලියන්න.', en: 'Answer the following questions.' },
  blank: { label: 'හිස්තැන්', si: 'හිස්තැන් පුරවන්න.', en: 'Fill in the blanks.' },
  tf: { label: 'හරි / වැරදි', si: 'හරි නම් (✓) ලකුණ ද වැරදි නම් (✗) ලකුණ ද යොදන්න.', en: 'Mark (✓) if true or (✗) if false.' },
  task: { label: 'ලිවීම / ඇඳීම / වගුව', si: 'පහත කාර්යය කරන්න.', en: 'Complete the following task.' },
  free: { label: 'නිදහස් කොටස', si: '', en: '' },
  multi: { label: '(a)–(d) නිවැරදි ඒවා', si: 'පහත එක් එක් ප්‍රශ්නයේ (a), (b), (c), (d) ප්‍රතිචාර හතරෙන් එකක් හෝ වැඩි ගණනක් නිවැරදිය. පහත වගුවට අනුව පිළිතුර ලකුණු කරන්න.', en: 'For each question, one or more of the responses (a), (b), (c) and (d) is correct. Mark your answer according to the table below.' },
  pair: { label: 'ප්‍රකාශ දෙක', si: 'සෑම ප්‍රශ්නයකම ප්‍රකාශ දෙකක් දී ඇත. පහත වගුවෙන් වඩාත්ම ගැළපෙන ප්‍රතිචාරය තෝරන්න.', en: 'Two statements are given in each question. From the table below, select the response that best fits them.' },
  match: { label: 'යා කිරීම', si: 'ගැළපෙන පරිදි යා කරන්න.', en: 'Match the following.' },
}
// The fixed tables printed above the two kinds of question they explain.
export const KEYS = {
  multi: {
    si: [['(1)', '(2)', '(3)', '(4)', '(5)'], ['(a), (b) පමණක් නිවැරදිය', '(b), (c) පමණක් නිවැරදිය', '(c), (d) පමණක් නිවැරදිය', '(d), (a) පමණක් නිවැරදිය', 'වෙනත් සංයෝජනයක් නිවැරදිය']],
    en: [['(1)', '(2)', '(3)', '(4)', '(5)'], ['Only (a) and (b) are correct', 'Only (b) and (c) are correct', 'Only (c) and (d) are correct', 'Only (d) and (a) are correct', 'Any other number or combination is correct']],
  },
  pair: {
    si: [['ප්‍රතිචාරය', 'පළමු ප්‍රකාශය', 'දෙවන ප්‍රකාශය'], ['(1)', 'සත්‍යයි', 'සත්‍යයි, පළමුවැන්න නිවැරදිව පහදයි'], ['(2)', 'සත්‍යයි', 'සත්‍යයි, නමුත් පළමුවැන්න නිවැරදිව නොපහදයි'], ['(3)', 'සත්‍යයි', 'අසත්‍යයි'], ['(4)', 'අසත්‍යයි', 'සත්‍යයි'], ['(5)', 'අසත්‍යයි', 'අසත්‍යයි']],
    en: [['Response', 'First statement', 'Second statement'], ['(1)', 'True', 'True, and correctly explains the first'], ['(2)', 'True', 'True, but does not explain the first'], ['(3)', 'True', 'False'], ['(4)', 'False', 'True'], ['(5)', 'False', 'False']],
  },
}
export const PAIR_HEAD = { si: ['පළමු ප්‍රකාශය', 'දෙවන ප්‍රකාශය'], en: ['First statement', 'Second statement'] }
export const responseLabel = (i) => `(${String.fromCharCode(97 + (i % 26))})`
export const itemLabel = (i) => `${ROMAN[i] || i + 1}.`
export const hasParts = (type) => type === 'structured' || type === 'essay'
// Headers of term tests and model papers. Their parts are named by their own titles, not by I, II.
export const TERM = ['adv', 'term', 'board', 'model']
export const NUMBERS = ['', 'two', 'round']
// What the lines under a part of a question can be instead.
export const ROOMS = ['axes', 'graph', 'box']
export const STYLES = [...TERM, 'exam', 'classic', 'grid', 'unit', 'kids', 'modern', 'simple', 'ribbon', 'tab', 'side', 'note', 'badge', 'wave', 'none']
export const BORDERS = ['', 'none', 'single', 'double', 'dashed', 'thick', 'corners', 'dots']
export const FONTS = { sans: "'Noto Sans Sinhala'", serif: "'Noto Serif Sinhala'", abhaya: "'Abhaya Libre'", yaldevi: "'Yaldevi'", gemunu: "'Gemunu Libre'" }
// Space left on the paper for the student's work.
export const SPACES = ['dots', 'rule', 'guide', 'squares', 'box', 'omr']

export const newPart = (lines = 2) => ({ id: uid(), text: '', lines, marks: '', subs: [] })
export function newQuestion(type, options = 5) {
  const q = { id: uid(), text: '' }
  if (type === 'mcq') return { ...q, options: Array(options).fill('') }
  if (type === 'match' || type === 'pair') return { ...q, answer: '' }
  if (type === 'multi') return { ...q, statements: ['', '', '', ''] }
  if (type === 'short') return { ...q, lines: 2 }
  if (hasParts(type)) return { ...q, parts: [newPart(type === 'structured' ? 2 : 0)] }
  return q
}
export const newSection = (type, lang = 'si') => ({ id: uid(), type, title: SECTION_TYPES[type][lang], marks: '', questions: type === 'task' || type === 'free' ? [] : [newQuestion(type)], ...(type === 'task' && { space: { kind: 'rule', n: 8 } }) })

const newHeader = { school: '', exam: '', grade: '', subject: '', time: '', paperNo: '', code: '', marks: '', topic: '', school2: '', exam2: '', subject2: '', time2: '', reading: '', by: '', part: '' }
const SETTINGS = { style: 'exam', unit: false, lang: 'si', cols: 1, noWrite: false, size: 13, continuous: true, name: false, marksTable: false, key: false, watermark: '', accent: '#1433c4', border: '', borderColor: '#000000', font: 'sans', logo: '', numbers: '', start: 1, page: 1, cover: false, room: 0, pad: 58 }
export const newPaper = (settings = {}) => ({
  header: { ...newHeader },
  settings: { ...SETTINGS, ...settings }, instructions: [], assets: {}, sections: [newSection('mcq', settings.lang)],
})

// Things placed freely on a page. `text` and `box` are the same thing: words, a frame, or both.
export const FREE_KINDS = ['icon', 'image', 'text', 'box', 'lines', 'table']
const HEAD_KEYS = new RegExp('\\{(' + [...Object.keys(newHeader), 'page', 'pages'].join('|') + ')\\}', 'g')
export const headKeys = (text) => [...new Set([...String(text || '').matchAll(HEAD_KEYS)].map((m) => m[1]))]
// Puts the paper's own details where a box says {subject}. Nothing is printed when all of them are missing.
// `names` is given while editing, to show what will come there.
export function fillHead(text, paper, { page = 1, pages = 1, names } = {}) {
  const value = (k) => (k === 'page' ? String(page) : k === 'pages' ? String(pages) : k === 'grade' ? gradeLabel(paper.header.grade, paper.settings.lang) : String(paper.header[k] ?? '')).trim()
  const keys = headKeys(text)
  if (keys.length && !names && keys.every((k) => !value(k))) return ''
  return String(text || '').replace(HEAD_KEYS, (_, k) => value(k) || (names ? `‹${names[k] || k}›` : ''))
}

// An empty document with no printed header: the teacher adds the parts.
export const newBlank = (lang) => ({ ...newPaper({ lang, style: 'none' }), sections: [] })

// Fills in everything a paper saved by an older version (or damaged by hand) does not have.
export function normalizePaper(p) {
  const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [])
  const hex = (v, or) => (/^#[0-9a-f]{6}$/i.test(v) ? v : or)
  const old = !p?.settings
  const settings = { ...SETTINGS, ...(old && { style: 'classic', continuous: false, name: true }), ...p?.settings }
  if (!STYLES.includes(settings.style)) settings.style = 'classic'
  if (!WORDS[settings.lang]) settings.lang = 'si'
  settings.size = Math.min(20, Math.max(10, Number(settings.size) || 13))
  settings.cols = Number(settings.cols) === 2 ? 2 : 1
  if (!BORDERS.includes(settings.border)) settings.border = ''
  if (!FONTS[settings.font]) settings.font = 'sans'
  if (!NUMBERS.includes(settings.numbers)) settings.numbers = ''
  if (!/^#[0-9a-f]{6}$/i.test(settings.borderColor)) settings.borderColor = '#000000'
  const num = (v, low, high, or) => (Number.isFinite(Number(v)) ? Math.min(high, Math.max(low, Number(v))) : or)
  // Stickers, pictures and words placed freely on a page, in A4 pixels (794 x 1123).
  const decor = list(p?.decor).filter((x) => FREE_KINDS.includes(x.kind)).slice(0, 200).map((x, i) => ({
    ...x, id: x.id || `d${i}`, page: Math.floor(num(x.page, 0, 99, 0)), x: num(x.x, -100, 794, 0), y: num(x.y, -100, 1123, 0), w: num(x.w, 16, 794, 80), h: x.h ? num(x.h, 16, 1123, 80) : 0, opacity: num(x.opacity, 5, 100, 100), rot: num(x.rot, -180, 180, 0),
    color: /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : '#000000', text: String(x.text ?? '').slice(0, 300),
    size: x.size ? num(x.size, 7, 90, 14) : 0, line: num(x.line, 0, 10, 0), round: num(x.round, 0, 80, 0), fill: hex(x.fill, ''), align: ['left', 'right'].includes(x.align) ? x.align : '', light: Boolean(x.light), every: Boolean(x.every), dash: Boolean(x.dash),
    ...(x.kind === 'table' && { rows: Math.floor(num(x.rows, 1, 30, 2)), cols: Math.floor(num(x.cols, 1, 12, 3)), cells: (Array.isArray(x.cells) ? x.cells : []).slice(0, 30).map((r) => (Array.isArray(r) ? r.slice(0, 12).map((c) => String(c ?? '').slice(0, 200)) : [])) }),
  }))
  // Where the first questions begin on page one, and how far the words stay from the sides of the paper.
  settings.room = Math.round(num(settings.room, 0, 900, 0))
  settings.pad = Math.round(num(settings.pad, 30, 120, 58))
  // Part B printed on its own can go on from question 5 and page 9.
  settings.start = Math.floor(num(settings.start, 1, 99, 1))
  settings.page = Math.floor(num(settings.page, 1, 99, 1))
  // A part made narrower than the page: x and w in % of the line, gap is the room left above it.
  const placed = (b) => { if (!b || typeof b !== 'object') return null; const w = num(b.w, 25, 100, 100); return { w, x: num(b.x, 0, 100 - w, 0), gap: num(b.gap, 0, 700, 0) } }
  const points = (v) => list(v).slice(0, 30).map((x, i) => ({ id: x.id || `m${i}`, text: String(x.text ?? ''), marks: String(x.marks ?? '').slice(0, 20) }))
  const part = (x, i) => ({ lines: 0, marks: '', ...x, id: x.id || `p${i}`, subs: list(x.subs).map((s, k) => ({ lines: 0, marks: '', ...s, id: s.id || `s${k}`, items: list(s.items).slice(0, 12).map((t, m) => ({ text: '', lines: 0, ...t, id: t.id || `i${m}` })) })) })
  return {
    scheme: { notes: String(p?.scheme?.notes ?? ''), questions: p?.scheme?.questions !== false },
    header: { ...newHeader, ...p?.header }, settings, decor, assets: p?.assets && typeof p.assets === 'object' ? p.assets : {},
    instructions: Array.isArray(p?.instructions) ? p.instructions.map(String) : [],
    sections: list(p?.sections).filter((s) => SECTION_TYPES[s.type]).map((s, i) => ({
      ...s, box: placed(s.box), points: points(s.points), table: s.table && Array.isArray(s.table.head) ? { head: s.table.head.slice(0, 8).map(String), rows: Math.min(30, Math.max(0, Math.floor(Number(s.table.rows) || 0))), cells: (Array.isArray(s.table.cells) ? s.table.cells : []).slice(0, 30).map((r) => (Array.isArray(r) ? r.slice(0, 8).map((x) => String(x ?? '')) : [])) } : null,
      space: SPACES.includes(s.space?.kind) ? { kind: s.space.kind, n: Math.min(60, Math.max(1, Math.floor(Number(s.space.n) || 1))) } : null, id: s.id || `x${i}`, questions: list(s.questions).map((q, k) => ({ ...q, id: q.id || `q${k}`, points: points(q.points), ...(s.type === 'mcq' && { options: Array.isArray(q.options) ? q.options : [] }), ...(hasParts(s.type) && { parts: list(q.parts).map(part) }), ...(s.type === 'multi' && { statements: [0, 1, 2, 3].map((n) => String(q.statements?.[n] ?? '')) }) })),
    })),
  }
}

// A grade typed as a bare number, the way it is printed.
export function gradeLabel(grade, lang) {
  const n = String(grade ?? '').trim().match(/^\d{1,2}$/)?.[0]
  return n ? (lang === 'en' ? `Grade ${Number(n)}` : `${Number(n)} ශ්‍රේණිය`) : String(grade ?? '')
}

// Words for a word box, typed with / or commas or on separate lines.
export const wordList = (v) => String(v || '').split(/[/,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 40)
// "01." and "(i)" on unit tests, "I." and "1." on other papers.
// Free sections carry no number and do not use one up.
export const sectionLabel = (paper, at) => {
  if (paper.sections[at]?.type === 'free' || TERM.includes(paper.settings.style)) return ''
  const i = paper.sections.slice(0, at).filter((s) => s.type !== 'free').length
  return paper.settings.unit ? `${String(i + 1).padStart(2, '0')}.` : `${ROMAN[i] || i + 1}.`
}
// A question marked `or` is another choice for the one before it: 9(A), 9(B). `s` is the section it is in.
const isOr = (s, i) => i > 0 && Boolean(s?.questions[i]?.or)
export function questionLabel(paper, start, i, s) {
  if (paper.settings.unit) return subLabel(i)
  let n = start + i
  for (let k = 1; k <= i; k++) if (isOr(s, k)) n--
  let first = i
  while (isOr(s, first)) first--
  const no = paper.settings.numbers ? String(n).padStart(2, '0') : String(n)
  if (isOr(s, i) || isOr(s, i + 1)) return `${no}(${String.fromCharCode(65 + i - first)})`
  return paper.settings.numbers === 'round' ? `(${no})` : no + '.'
}
// "Answer only one of 9(A) or 9(B)", printed above the first of them.
export function eitherLine(paper, start, i, s) {
  if (paper.settings.unit || isOr(s, i) || !isOr(s, i + 1)) return ''
  const names = [questionLabel(paper, start, i, s)]
  for (let k = i + 1; isOr(s, k); k++) names.push(questionLabel(paper, start, k, s))
  const w = WORDS[paper.settings.lang]
  return w.either.replace('{0}', names.join(w.or))
}
// Rows of the examiner's table on the cover: one for each written question, one for a whole part of numbered answers.
export function coverParts(paper) {
  const starts = startNumbers(paper)
  const parts = paper.sections.map((s, si) => [s, si]).filter(([s]) => s.questions.length)
    .map(([s, si], at) => ({ part: String.fromCharCode(65 + (at % 26)), choice: isChoice(s.type), rows: s.questions.map((_, i) => questionLabel(paper, starts[si], i, s).replace(/\.$/, '')) }))
  const many = parts.reduce((n, p) => n + (p.choice ? 1 : p.rows.length), 0) > 16
  return parts.map(({ part, choice, rows }) => ({ part, rows: (choice || many) && rows.length > 1 ? [`${rows[0]} – ${rows.at(-1)}`] : rows }))
}

// "AL/2027/01-S-II (B)" gives the boxes 01, S and II; the whole line is printed at the top of each page.
export const codeBoxes = (code) => String(code || '').replace(/\([^)]*\)/g, ' ').split(/[\s/,-]+/).filter(Boolean).slice(-3)

export const lineCount = (v) => Math.min(40, Math.max(0, Math.floor(Number(v) || 0)))
export const partLabel = (i) => `(${String.fromCharCode(97 + (i % 26))})`
export const subLabel = (i) => `(${(ROMAN[i] || String(i + 1)).toLowerCase()})`
export const statementLabel = (i) => `(${String.fromCharCode(65 + (i % 26))})`
// First question number of each section.
export function startNumbers(paper) {
  const first = Number(paper.settings.start) || 1
  let n = first
  return paper.sections.map((s) => { const at = paper.settings.continuous ? n : first; n += s.questions.filter((_, i) => !isOr(s, i)).length; return at })
}
// How many answer columns fit in a line of the given width (in characters).
export function optionColumns(q, chars) {
  const n = q.options.length || 1
  if (Number(q.cols)) return Math.min(Number(q.cols), n)
  if (q.optionImages?.some(Boolean)) return Math.min(n, chars > 60 ? 3 : 2)
  const longest = Math.max(1, ...q.options.map((o) => plain(parseRich(o)).length)) + 6
  return [n, 3, 2].find((c) => c <= n && c * longest <= chars) || 1
}

// Right-hand column of a matching question, mixed in a repeatable way.
export function shuffledAnswers(questions) {
  const a = questions.map((q) => q.answer || '')
  if (a.length < 2) return a
  return [...a.filter((_, i) => i % 2 === 1), ...a.filter((_, i) => i % 2 === 0)]
}

// Reads questions pasted as plain text:  "1. question"  followed by  "(1) answer (2) answer ..."
export function parseQuestions(text) {
  const out = []
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const q = line.match(/^(\d{1,3})\s*[.)]\s*(.+)$/)
    if (q) { out.push({ id: uid(), text: q[2], options: [] }); continue }
    const last = out.at(-1)
    if (!last) { out.push({ id: uid(), text: line, options: [] }); continue }
    const key = line.match(/^(?:නිවැරදි\s+)?(?:පිළිතුර|උත්තරය|answer|ans)\s*[:.–-]*\s*\(?(\d)\)?\.?$/i)
    if (key && last.options.length) { last.correct = Number(key[1]); continue }
    const answers = [...line.matchAll(/\((\d)\)\s*(.*?)(?=\s*\(\d\)|$)/g)].map((m) => m[2].trim())
    if (/^\(\d\)/.test(line) && answers.length) last.options.push(...answers)
    else if (last.options.length) last.options[last.options.length - 1] += ' ' + line
    else last.text += '\n' + line
  }
  return out
}

// ---- marking scheme ----
// Answers live on the questions themselves: `correct` for numbered answers, `ans` (words), `points` (how the marks
// are given) and `ansImage` for the rest, so the scheme always follows the paper.
export const isChoice = (type) => type === 'mcq' || type === 'multi' || type === 'pair'
export const choiceCount = (type, q) => (type === 'mcq' ? q.options.length : 5)
const said = (v) => String(v ?? '').trim()
const written = (x) => Boolean(said(x.ans) || x.ansImage || x.points?.some((p) => said(p.text)))
const partDone = (p) => written(p) || (p.subs?.length > 0 && p.subs.every((x) => written(x) || (x.items?.length > 0 && x.items.every(written))))
export function isAnswered(q, type) {
  if (isChoice(type)) return Boolean(q.correct)
  if (type === 'match') return Boolean(said(q.answer))
  return written(q) || (hasParts(type) && q.parts.length > 0 && q.parts.every(partDone))
}
// Sections without questions that can still have an answer: a drawing, a table, a scanned question.
export const holdsWork = (s) => s.type === 'task' || (s.type === 'free' && !s.questions.length && Boolean(s.image || s.table || s.space || s.words || s.passage || written(s)))

// What is wrong with the marks of a question, as [given, added up], or null.
export function marksClash(q, type) {
  const total = Number(q.marks)
  if (!(total > 0)) return null
  const add = (list) => (list.length && list.every((x) => said(x.marks) && Number.isFinite(Number(x.marks))) ? list.reduce((n, x) => n + Number(x.marks), 0) : null)
  for (const list of [hasParts(type) ? q.parts : [], q.points || []]) { const n = add(list); if (n !== null && n !== total) return [total, n] }
  return null
}

// The paper with everything only the students need taken off.
// A heading the teacher made from boxes stays on it.
export const schemePaper = (paper) => ({ ...paper, instructions: [], decor: paper.settings.room ? paper.decor.filter((d) => d.every || (!d.page && d.y < 50 + paper.settings.room)) : [], settings: { ...paper.settings, name: false, marksTable: false, noWrite: false, key: false, cover: false, cols: 1 } })

// The scheme as a list of rows, drawn on the page and written to Word from the same list.
export function schemeRows(paper) {
  const w = WORDS[paper.settings.lang]
  const show = paper.scheme.questions
  const starts = startNumbers(paper)
  const out = []
  const answer = (x, at, level) => {
    said(x.ans).split('\n').forEach((text) => text.trim() && out.push({ ...at, k: 'ans', level, text }))
    if (x.ansImage) out.push({ ...at, k: 'image', level, image: x.ansImage })
    const points = (x.points || []).filter((p) => said(p.text) || said(p.marks))
    points.forEach((p) => out.push({ ...at, k: 'point', level, text: p.text, marks: said(p.marks) }))
  }
  const ask = (x, at, level, label, extra) => out.push({ ...at, k: 'ask', level, label, text: show ? String(x.text || '') : '', marks: said(x.marks), keep: true, ...extra })
  paper.sections.forEach((s, si) => {
    const at = { s: s.id }
    const work = holdsWork(s)
    if (!s.questions.length && !(work && written(s))) return
    out.push({ ...at, k: 'heading', label: sectionLabel(paper, si), text: s.title || '', marks: said(s.marks), keep: true })
    answer(s, at, 0)
    if (isChoice(s.type)) {
      const cells = s.questions.map((q, i) => [starts[si] + i, q.correct || ''])
      for (let i = 0; i < cells.length; i += 100) out.push({ ...at, k: 'grid', cells: cells.slice(i, i + 100) })
      const each = Number(s.each) > 0 ? Number(s.each) : 1
      out.push({ ...at, k: 'each', text: `${w.each.replace('{0}', each)} :  ${each} × ${cells.length} = ${Math.round(each * cells.length * 100) / 100}` })
      const why = s.questions.map((q, i) => [q, i]).filter(([q]) => written(q))
      if (why.length) out.push({ ...at, k: 'label', text: w.why, keep: true })
      why.forEach(([q, i]) => { const here = { ...at, q: q.id }; out.push({ ...here, k: 'ask', level: 0, label: questionLabel(paper, starts[si], i, s), text: '', marks: '', keep: true }); answer(q, here, 0) })
      return
    }
    s.questions.forEach((q, i) => {
      const here = { ...at, q: q.id }
      if (said(q.aim)) out.push({ ...here, k: 'aim', label: w.aim, text: q.aim, keep: true })
      if (said(q.outcomes)) out.push({ ...here, k: 'list', label: w.outcomes, items: q.outcomes.split('\n').filter((x) => x.trim()), keep: true })
      ask(q, here, 0, questionLabel(paper, starts[si], i, s))
      answer(s.type === 'match' ? { ...q, ans: [q.answer, q.ans].filter(Boolean).join('\n') } : q, here, 0)
      if (hasParts(s.type)) q.parts.forEach((p, k) => {
        ask(p, here, 1, partLabel(k)); answer(p, here, 1)
        p.subs.forEach((x, m) => { ask(x, here, 2, subLabel(m)); answer(x, here, 2); x.items.forEach((t, n) => { ask(t, here, 3, itemLabel(n)); answer(t, here, 3) }) })
      })
      if (said(q.note)) out.push({ ...here, k: 'note', label: w.note, text: q.note })
    })
  })
  // A label with nothing beside it takes the first line of its answer, and nothing is held to a row that is not there.
  for (let i = 0; i < out.length; i++) if (out[i].k === 'ask' && !out[i].text.trim() && out[i + 1]?.k === 'ans' && out[i + 1].level === out[i].level) { out[i].ans = out[i + 1].text; out.splice(i + 1, 1) }
  out.forEach((r, i) => { const next = out[i + 1]; if (!next || (r.k === 'ask' && !['ans', 'image', 'point'].includes(next.k) && !(next.k === 'ask' && next.level > r.level))) r.keep = false })
  return out
}

// ---- question bank ----
// Every picture a question, section or paper points to.
export function assetIds(node, ids = new Set()) {
  if (Array.isArray(node)) node.forEach((x) => assetIds(x, ids))
  else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) {
    if (k === 'asset') ids.add(v)
    else if (k === 'optionImages') (v || []).forEach((x) => x && ids.add(x))
    else assetIds(v, ids)
  }
  return ids
}
const pickAssets = (assets, node) => Object.fromEntries([...assetIds(node)].filter((id) => assets[id]).map((id) => [id, assets[id]]))
// These make no sense one question at a time.
const isWhole = (s) => s.type === 'match' || Boolean(said(s.passage) || said(s.words) || s.table || s.image)
const hasWords = (q) => Boolean(said(q.text) || q.image || q.parts?.some((p) => said(p.text) || p.image) || q.statements?.some(said))

// What a paper has to offer the bank. `only` is the id of one question or one section.
export function bankItems(paper, only) {
  const tags = { subject: said(paper.header.subject), grade: said(paper.header.grade), topic: said(paper.header.topic) }
  const item = (type, whole, data) => ({ ...tags, type, whole, marks: said(data.marks), data, assets: pickAssets(paper.assets, data) })
  return paper.sections.flatMap((s) => {
    const all = s.id === only || (!only && isWhole(s))
    if (all) return s.questions.some(hasWords) || (holdsWork(s) && isWhole(s) && (only || s.type !== 'free' || s.image)) ? [item(s.type, true, s)] : []
    return s.questions.filter((q) => (only ? q.id === only : true) && hasWords(q)).map((q) => item(s.type, false, { ...q, or: undefined, newPage: undefined, tp: undefined, ap: undefined }))
  })
}

// Puts questions from the bank into a paper: single ones join the last section of their kind.
export function addFromBank(paper, items) {
  const sections = [...paper.sections]
  let assets = { ...paper.assets }
  let first = ''
  for (const { type, whole, data, assets: pictures } of items) {
    if (!SECTION_TYPES[type] || !data) continue
    assets = { ...assets, ...pictures }
    if (whole) {
      const s = { ...structuredClone(data), id: uid(), type, newPage: false }
      s.questions = (s.questions || []).map((q) => ({ ...q, id: uid() }))
      first ||= s.questions[0]?.id || s.id
      sections.push(s)
      continue
    }
    const q = { ...structuredClone(data), id: uid() }
    first ||= q.id
    const at = sections.findLastIndex((s) => s.type === type && !isWhole(s))
    if (at < 0) sections.push({ ...newSection(type, paper.settings.lang), questions: [q] })
    else { const old = sections[at].questions; sections[at] = { ...sections[at], questions: [...(old.length === 1 && !hasWords(old[0]) ? [] : old), q] } }
  }
  return { paper: { ...paper, assets, sections }, first }
}

// ---- before it is printed ----
// Everything a teacher would want to put right first. `must` marks what a student would trip over.
export function paperProblems(paper) {
  const out = []
  const starts = startNumbers(paper)
  const seen = new Map()
  const open = /\[(?:DIAGRAM|FIGURE|IMAGE|රූපය|රූප සටහන)[^\]]*\]/i
  // The usual number of answers in each part. When two numbers are as common, the larger is taken: answers get lost, not added.
  const sizes = new Map()
  for (const s of paper.sections) if (s.type === 'mcq') { const c = sizes.get(s.title) || {}; s.questions.forEach((q) => { if (hasWords(q)) c[q.options.length] = (c[q.options.length] || 0) + 1 }); sizes.set(s.title, c) }
  const usual = (s) => Number(Object.entries(sizes.get(s.title)).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0])
  if (paper.settings.style !== 'none') for (const k of ['school', 'subject']) if (!said(paper.header[k])) out.push({ k, tab: 'header' })
  if (!paper.sections.some((s) => s.questions.length || holdsWork(s) || s.type === 'free')) out.push({ k: 'none', must: true, tab: 'questions' })
  paper.sections.forEach((s, si) => s.questions.forEach((q, i) => {
    const add = (k, more) => out.push({ k, s: s.id, q: q.id, n: questionLabel(paper, starts[si], i, s).replace(/\.$/, ''), tab: 'questions', ...more })
    if (!hasWords(q) && !q.options?.some(said)) return add('empty', { must: true })
    const words = JSON.stringify([q.text, q.options, q.parts, q.statements])
    if (s.type === 'mcq' && q.options.some((o, k) => !said(o) && !q.optionImages?.[k])) add('option', { must: true })
    if (s.type === 'mcq') { const all = q.options.map(said).filter(Boolean); if (new Set(all).size < all.length) add('same', { must: true }) }
    if (s.type === 'mcq' && q.options.length !== usual(s)) add('count', { of: [q.options.length, usual(s)] })
    if (open.test(words)) add('diagram', { must: true })
    if (words.includes('[?]')) add('unread', { must: true })
    const key = [said(q.text), ...(q.options || [])].join('|').replace(/\s+/g, ' ').toLowerCase()
    if (said(q.text) && s.type !== 'match') { if (seen.has(key)) add('twice', { must: true, of: seen.get(key) }); else seen.set(key, questionLabel(paper, starts[si], i, s).replace(/\.$/, '')) }
    const clash = marksClash(q, s.type)
    if (clash) add('marks', { must: true, of: clash })
    if (!isAnswered(q, s.type)) add('answer', { tab: 'scheme' })
  }))
  return out
}

// "Paper 05" is followed by "Paper 06". A year is left as it is.
export const nextNumber = (text) => String(text || '').replace(/(^|\D)(\d{1,3})(?!.*\d)/, (_, a, n) => a + String(Number(n) + 1).padStart(n.length, '0'))

// The same layout with the questions and answers taken out. `full` gives how many of each: a number, or { n, or: [places that are another choice] }.
export function emptied(paper, full) {
  const none = { text: '', image: undefined, ans: '', ansImage: undefined, points: [] }
  const bare = (q, type, marks) => ({ ...q, ...none, marks: q.marks || marks, id: uid(), aim: '', outcomes: '', note: '', optionImages: undefined, correct: null, ...(q.options && { options: q.options.map(() => '') }), ...(q.statements && { statements: type === 'multi' ? ['', '', '', ''] : undefined }), ...(q.choices && { choices: '' }), ...('answer' in q && { answer: '' }), ...(hasParts(type) && { parts: q.parts.map((p) => ({ ...p, ...none, id: uid(), subs: p.subs.map((x) => ({ ...x, ...none, id: uid(), items: (x.items || []).map((t) => ({ ...t, ...none, id: uid() })) })) })) }) })
  return { ...paper, header: { ...paper.header, topic: '' }, sections: paper.sections.map((s, i) => ({ ...s, ans: '', ansImage: undefined, points: [], passage: s.passage ? '' : s.passage, words: s.words ? '' : s.words, table: s.table && { ...s.table, head: s.table.head.map(() => ''), cells: [] }, questions: Array.from({ length: s.questions.length ? full?.[i]?.n || full?.[i] || s.questions.length : 0 }, (_, k) => ({ ...bare((!full?.[i] && s.questions[k]) || s.questions[0], s.type, s.questions[0].marks), or: full?.[i] ? Boolean(full[i].or?.includes(k)) : isOr(s, k) })) })) }
}
export function nextPaper(data, title) {
  const old = normalizePaper(data)
  const paper = emptied(old)
  return { title: title ? nextNumber(title) : '', data: { ...paper, header: { ...paper.header, exam: nextNumber(old.header.exam) } } }
}

// ---- the teacher's own templates ----
// The printed heading, remade from boxes that can be moved and pulled to any size.
export function ownHeader(paper) {
  const box = (text, x, y, w, h, more) => ({ id: uid(), kind: 'box', page: 0, text, x, y, w, h, size: 14, color: '#000000', opacity: 100, rot: 0, ...more })
  const w = WORDS[paper.settings.lang]
  const logo = paper.settings.logo ? [{ id: uid(), kind: 'image', asset: paper.settings.logo, page: 0, x: 58, y: 58, w: 66 }] : []
  const heads = [
    box('{school}', 137, 58, 520, 38, { size: 22 }), box('{exam}', 137, 98, 520, 30, { size: 16 }),
    box('{grade}', 58, 138, 190, 42, { line: 1.5, round: 8 }), box('{subject} {paperNo}', 258, 138, 278, 42, { line: 1.5, round: 8, size: 18 }), box(w.time + ' : {time}', 546, 138, 190, 42, { line: 1.5, round: 8 }),
  ]
  return { ...paper, decor: [...logo, ...heads, ...(paper.decor || [])], settings: { ...paper.settings, style: 'none', logo: '', room: 132 } }
}
export const newTemplate = (lang = 'si') => ownHeader({ ...newPaper({ lang }), sections: [newSection('mcq', lang), newSection('structured', lang)], decor: [] })
// What is kept of a paper as a template: its layout only, or its questions too.
export const toTemplate = (data, questions) => { const p = normalizePaper(data); return questions ? p : emptied(p) }

// What the teacher saved about the class, put on a new paper. `look` also brings the usual design.
export function withMine(paper, mine, look) {
  if (!mine) return paper
  const header = { ...paper.header, ...(mine.school && !(look && paper.header.school) && { school: mine.school, school2: '' }), ...(look && { subject: paper.header.subject || mine.subject || '', grade: paper.header.grade || mine.grade || '' }) }
  return { ...paper, header, settings: { ...paper.settings, ...(look && mine.look) } }
}
