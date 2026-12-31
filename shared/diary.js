// Dates of a diary. A page that comes again and again (365 daily pages, 12 months) is kept once,
// with page.repeat = { kind, from, n, lang }, and words like {date} are filled in when it is drawn.
const DAY = 86400000
export const CALENDAR = {
  si: {
    months: ['ජනවාරි', 'පෙබරවාරි', 'මාර්තු', 'අප්‍රේල්', 'මැයි', 'ජූනි', 'ජූලි', 'අගෝස්තු', 'සැප්තැම්බර්', 'ඔක්තෝබර්', 'නොවැම්බර්', 'දෙසැම්බර්'],
    days: ['සඳුදා', 'අඟහරුවාදා', 'බදාදා', 'බ්‍රහස්පතින්දා', 'සිකුරාදා', 'සෙනසුරාදා', 'ඉරිදා'], short: ['ස', 'අ', 'බ', 'බ්‍ර', 'සි', 'සෙ', 'ඉ'], brief: ['සඳු', 'අඟ', 'බදා', 'බ්‍රහ', 'සිකු', 'සෙන', 'ඉරි'],
  },
  en: {
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], short: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], brief: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
}
export const KINDS = ['month', 'week', 'day', 'copy']
export const MOST = 400 // times one page may repeat

const parse = (s) => { const t = Date.parse(`${s}T00:00:00Z`); return Number.isNaN(t) ? Date.UTC(2027, 0, 1) : t }
export const iso = (t) => new Date(t).toISOString().slice(0, 10)
const weekday = (t) => (new Date(t).getUTCDay() + 6) % 7 // Monday is 0
export const monday = (s) => { const t = parse(s); return iso(t - weekday(t) * DAY) }
export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(`${s}T00:00:00Z`))
export const times = (r) => (r ? Math.min(MOST, Math.max(1, Math.floor(Number(r.n)) || 1)) : 1)

const startOf = (r, i) => {
  const t = parse(r.from)
  if (r.kind === 'month') { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + i, 1) }
  return t + i * DAY * (r.kind === 'week' ? 7 : 1)
}

// The whole of a year, for each kind of page.
export function yearOf(kind, year, lang) {
  const first = `${year}-01-01`
  if (kind === 'month') return { kind, from: first, n: 12, lang }
  if (kind === 'day') return { kind, from: first, n: (parse(`${year + 1}-01-01`) - parse(first)) / DAY, lang }
  const from = monday(first)
  return { kind: 'week', from, n: Math.floor((parse(`${year}-12-31`) - parse(from)) / (DAY * 7)) + 1, lang }
}

// Dates of one month under each weekday, always six rows.
export function monthColumns(year, month) {
  const gap = weekday(Date.UTC(year, month, 1)); const count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return Array.from({ length: 7 }, (_, c) => Array.from({ length: 6 }, (_, row) => { const d = row * 7 + c - gap + 1; return d > 0 && d <= count ? String(d) : '' }))
}

export function wordsFor(r, i = 0) {
  if (!r || r.kind === 'copy') return { n: String(i + 1) }
  const { months, days } = CALENDAR[r.lang] || CALENDAR.si
  const t = startOf(r, i); const d = new Date(t); const month = d.getUTCMonth(); const year = d.getUTCFullYear()
  const out = { n: String(i + 1), date: String(d.getUTCDate()), day: days[weekday(t)], month: months[month], year: String(year) }
  if (r.kind === 'month') monthColumns(year, month).forEach((c, k) => { out['c' + k] = c.join('\n') })
  if (r.kind === 'week') {
    for (let k = 0; k < 7; k++) out['d' + k] = String(new Date(t + k * DAY).getUTCDate())
    const e = new Date(t + 6 * DAY); const end = `${e.getUTCDate()} ${months[e.getUTCMonth()]} ${e.getUTCFullYear()}`
    out.range = e.getUTCMonth() === month ? `${d.getUTCDate()} – ${end}` : `${d.getUTCDate()} ${months[month]} – ${end}`
  }
  return out
}
export const fillText = (text, words) => text.replace(/\{([a-z]+\d?)\}/g, (all, k) => (Object.hasOwn(words, k) ? words[k] : all))

export const countOf = (pages) => pages.reduce((n, p) => n + times(p.repeat), 0)

// Every sheet of the finished diary as { page, i }. Month, week and day pages that stand next to
// each other are sorted by date, so January comes with its own weeks and days.
export function sheetsOf(pages) {
  const out = []
  let run = []
  const flush = () => {
    // The first week may begin in the old year, but its page still comes after the January page.
    const begin = Math.min(...run.filter((r) => r.kind !== 'week').map((r) => r.t))
    const start = Number.isFinite(begin) ? begin : -Infinity
    out.push(...run.map((r) => ({ ...r, key: Math.max(r.t, start) })).sort((a, b) => a.key - b.key || KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || a.at - b.at).map(({ page, i }) => ({ page, i })))
    run = []
  }
  pages.forEach((page, at) => {
    const r = page.repeat; const dated = r && ['month', 'week', 'day'].includes(r.kind)
    if (!dated) flush()
    for (let i = 0; i < times(r); i++) dated ? run.push({ page, i, at, kind: r.kind, t: startOf(r, i) }) : out.push({ page, i })
  })
  flush()
  return out
}
