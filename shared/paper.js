// Paper model shared by the on-screen pages and the Word export.
import { parseRich, plain } from './rich.js'

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
export const uid = () => Math.random().toString(36).slice(2, 10)

// Words printed on the paper follow the paper's own language, not the language of the site.
export const WORDS = {
  si: { time: 'කාලය', marks: 'ලකුණු', name: 'නම', index: 'විභාග අංකය', instructions: 'උපදෙස් :', next: '[අනෙක් පිටුව බලන්න.', key: 'පිළිතුරු', question: 'ප්‍රශ්න අංකය', got: 'ලැබූ ලකුණු', total: 'එකතුව', among: 'ඉහත ප්‍රකාශ අතුරෙන්,', part: 'කොටස', no: 'අංක', grade: 'ශ්‍රේණිය', subject: 'විෂය' },
  en: { time: 'Time', marks: 'Marks', name: 'Name', index: 'Index No.', instructions: 'Instructions:', next: '[See next page.', key: 'Answers', question: 'Question No.', got: 'Marks obtained', total: 'Total', among: 'Of the above statements,', part: 'Part', no: 'No.', grade: 'Grade', subject: 'Subject' },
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
export const STYLES = ['exam', 'classic', 'grid', 'unit', 'kids', 'modern', 'simple', 'ribbon', 'tab', 'side', 'note', 'badge', 'wave', 'none']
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

const newHeader = { school: '', exam: '', grade: '', subject: '', time: '', paperNo: '', code: '', marks: '', topic: '' }
const SETTINGS = { style: 'exam', unit: false, lang: 'si', cols: 1, noWrite: false, size: 13, continuous: true, name: false, marksTable: false, key: false, watermark: '', accent: '#1433c4', border: '', borderColor: '#000000', font: 'sans', logo: '' }
export const newPaper = (settings = {}) => ({
  header: { ...newHeader },
  settings: { ...SETTINGS, ...settings }, instructions: [], assets: {}, sections: [newSection('mcq', settings.lang)],
})

// An empty document with no printed header: the teacher adds the parts.
export const newBlank = (lang) => ({ ...newPaper({ lang, style: 'none' }), sections: [] })

// Fills in everything a paper saved by an older version (or damaged by hand) does not have.
export function normalizePaper(p) {
  const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [])
  const old = !p?.settings
  const settings = { ...SETTINGS, ...(old && { style: 'classic', continuous: false, name: true }), ...p?.settings }
  if (!STYLES.includes(settings.style)) settings.style = 'classic'
  if (!WORDS[settings.lang]) settings.lang = 'si'
  settings.size = Math.min(20, Math.max(10, Number(settings.size) || 13))
  settings.cols = Number(settings.cols) === 2 ? 2 : 1
  if (!BORDERS.includes(settings.border)) settings.border = ''
  if (!FONTS[settings.font]) settings.font = 'sans'
  if (!/^#[0-9a-f]{6}$/i.test(settings.borderColor)) settings.borderColor = '#000000'
  const num = (v, low, high, or) => (Number.isFinite(Number(v)) ? Math.min(high, Math.max(low, Number(v))) : or)
  // Stickers, pictures and words placed freely on a page, in A4 pixels (794 x 1123).
  const decor = list(p?.decor).filter((x) => ['icon', 'image', 'text'].includes(x.kind)).slice(0, 200).map((x, i) => ({
    ...x, id: x.id || `d${i}`, page: Math.floor(num(x.page, 0, 99, 0)), x: num(x.x, -100, 794, 0), y: num(x.y, -100, 1123, 0), w: num(x.w, 16, 794, 80), h: x.h ? num(x.h, 16, 1123, 80) : 0, opacity: num(x.opacity, 5, 100, 100), rot: num(x.rot, -180, 180, 0),
    color: /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : '#000000', text: String(x.text ?? '').slice(0, 300),
  }))
  const part = (x, i) => ({ lines: 0, marks: '', ...x, id: x.id || `p${i}`, subs: list(x.subs).map((s, k) => ({ lines: 0, marks: '', ...s, id: s.id || `s${k}`, items: list(s.items).slice(0, 12).map((t, m) => ({ text: '', lines: 0, ...t, id: t.id || `i${m}` })) })) })
  return {
    header: { ...newHeader, ...p?.header }, settings, decor, assets: p?.assets && typeof p.assets === 'object' ? p.assets : {},
    instructions: Array.isArray(p?.instructions) ? p.instructions.map(String) : [],
    sections: list(p?.sections).filter((s) => SECTION_TYPES[s.type]).map((s, i) => ({
      ...s, table: s.table && Array.isArray(s.table.head) ? { head: s.table.head.slice(0, 8).map(String), rows: Math.min(30, Math.max(0, Math.floor(Number(s.table.rows) || 0))), cells: (Array.isArray(s.table.cells) ? s.table.cells : []).slice(0, 30).map((r) => (Array.isArray(r) ? r.slice(0, 8).map((x) => String(x ?? '')) : [])) } : null,
      space: SPACES.includes(s.space?.kind) ? { kind: s.space.kind, n: Math.min(60, Math.max(1, Math.floor(Number(s.space.n) || 1))) } : null, id: s.id || `x${i}`, questions: list(s.questions).map((q, k) => ({ ...q, id: q.id || `q${k}`, ...(s.type === 'mcq' && { options: Array.isArray(q.options) ? q.options : [] }), ...(hasParts(s.type) && { parts: list(q.parts).map(part) }), ...(s.type === 'multi' && { statements: [0, 1, 2, 3].map((n) => String(q.statements?.[n] ?? '')) }) })),
    })),
  }
}

// Words for a word box, typed with / or commas or on separate lines.
export const wordList = (v) => String(v || '').split(/[/,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 40)
// "01." and "(i)" on unit tests, "I." and "1." on other papers.
// Free sections carry no number and do not use one up.
export const sectionLabel = (paper, at) => {
  if (paper.sections[at]?.type === 'free') return ''
  const i = paper.sections.slice(0, at).filter((s) => s.type !== 'free').length
  return paper.settings.unit ? `${String(i + 1).padStart(2, '0')}.` : `${ROMAN[i] || i + 1}.`
}
export const questionLabel = (paper, start, i) => (paper.settings.unit ? subLabel(i) : `${start + i}.`)

export const lineCount = (v) => Math.min(40, Math.max(0, Math.floor(Number(v) || 0)))
export const partLabel = (i) => `(${String.fromCharCode(97 + (i % 26))})`
export const subLabel = (i) => `(${(ROMAN[i] || String(i + 1)).toLowerCase()})`
export const statementLabel = (i) => `(${String.fromCharCode(65 + (i % 26))})`
// First question number of each section.
export function startNumbers(paper) {
  let n = 1
  return paper.sections.map((s) => { const at = paper.settings.continuous ? n : 1; n += s.questions.length; return at })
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
    const answers = [...line.matchAll(/\((\d)\)\s*(.*?)(?=\s*\(\d\)|$)/g)].map((m) => m[2].trim())
    if (/^\(\d\)/.test(line) && answers.length) last.options.push(...answers)
    else if (last.options.length) last.options[last.options.length - 1] += ' ' + line
    else last.text += '\n' + line
  }
  return out
}
