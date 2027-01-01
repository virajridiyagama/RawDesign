import { tr } from '../i18n.js'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BORDERS, FONTS, STYLES, SECTION_TYPES, SPACES, hasParts, newPart, newQuestion, newSection, normalizePaper, parseQuestions, partLabel, questionLabel, sectionLabel, startNumbers, statementLabel, subLabel, uid } from '../../../shared/paper.js'
import { inMath } from '../../../shared/rich.js'
import { LibraryDialog, urlToFile } from '../Library.jsx'
import { api, download } from '../api.js'
import SInput from '../SInput.jsx'
import VoiceBar from '../VoiceBar.jsx'
import { shrinkFile } from '../studio/render.js'
import { Ico } from '../studio/shapes.jsx'
import { useDocument } from '../useDocument.js'
import PaperPages, { Rich } from './PaperPages.jsx'
import { DECOR, DECOR_GROUPS, STICKER_WORDS } from './decor.js'
import ProjectsPanel from '../Projects.jsx'
import { newBlank } from '../../../shared/paper.js'
import { cleanScan, crop, rotate, trim } from './scan.js'
import Crop from './Crop.jsx'
import Scheme from './Scheme.jsx'
import AiPaper from './AiPaper.jsx'
import { abPapers, canShuffle } from '../../../shared/shuffle.js'
import Check from './Check.jsx'
import Take, { Sheets } from './Take.jsx'
import { textFrom } from '../pasteText.js'
import { readPaper } from '../../../shared/reader.js'
import { nextPaper, paperProblems } from '../../../shared/paper.js'
import Bank, { saveToBank } from '../Bank.jsx'
import { addFromBank, assetIds, bankItems, gradeLabel } from '../../../shared/paper.js'
import { NUMBERS, ROOMS, TERM } from '../../../shared/paper.js'
import { itemLabel, responseLabel } from '../../../shared/paper.js'
import { ownHeader, toTemplate } from '../../../shared/paper.js'
import Layout, { ItemEditor, isLayout } from './Layout.jsx'

const BORDER_NAMES = { '': tr('Style එකේ විදිහට'), none: tr('නැහැ'), single: tr('තනි ඉර'), double: tr('දෙබල ඉර'), dashed: tr('කැඩි ඉර'), thick: tr('ඝන රවුම්'), corners: tr('කොන් හතර'), dots: tr('තිත්') }
const FONT_NAMES = { sans: 'Noto Sans', serif: 'Noto Serif', abhaya: 'Abhaya', yaldevi: 'Yaldevi', gemunu: 'Gemunu' }
const COLOURS = ['#1433c4', '#0f766e', '#b91c1c', '#7c2d92', '#c2410c', '#15803d', '#be185d', '#0d1438', '#000000']
const SECTION_ICONS = { mcq: 'check', structured: 'layers', essay: 'pencil', short: 'text', blank: 'ruler', tf: 'cross', task: 'grid', match: 'shapes', free: 'spark', multi: 'check', pair: 'layers' }
// Ready-made parts that can be tapped, or dragged to a place on the page. [name, icon, what it starts as]
const PARTS = {
  heading: [tr('මාතෘකාවක්'), 'text', (lang) => ({ title: lang === 'en' ? 'Heading' : 'මාතෘකාව' })],
  para: [tr('ඡේදයක්'), 'pencil', () => ({ passage: '' })],
  photo: [tr('Photo / Scan'), 'image', () => ({})],
  table: [tr('වගුවක්'), 'grid', () => ({ table: { head: ['', '', ''], rows: 4 } })],
  lines: [tr('ලියන ඉරි'), 'ruler', () => ({ space: { kind: 'dots', n: 6 } })],
  box: [tr('හිස් කොටුවක්'), 'shapes', () => ({ space: { kind: 'box', n: 6 } })],
  periodic: ['Periodic Table', 'grid', () => ({ periodic: true })],
}
// What to call a part that has no question kind, going by what is in it.
const freeName = (s) => (s.periodic ? PARTS.periodic : s.image ? PARTS.photo : s.table ? PARTS.table : s.space ? (s.space.kind === 'box' ? PARTS.box : PARTS.lines) : s.passage != null && s.passage !== false ? PARTS.para : s.title?.trim() ? PARTS.heading : [tr('නිදහස් කොටස')])[0]
// A picture as wide as the page, unless that would make it taller than one.
const fitWidth = (a) => Math.max(10, Math.min(100, Math.floor(((960 * a.w) / a.h / 678) * 100)))
const STYLE_NAMES = { adv: tr('A/L විභාග (රාමුව, අංක කොටු)'), term: tr('වාර විභාග (දෙබස)'), board: tr('විභාග පත්‍රය (අංක පේළිය)'), model: tr('ගුරුවරයාගේ model paper'), none: tr('Header නැහැ'), ribbon: tr('රිබන්'), tab: tr('Folder'), side: tr('පැති තීරුව'), note: 'Highlight', badge: tr('මුද්‍රා'), wave: tr('රැල්ල'), exam: tr('විභාග පත්‍රය'), classic: tr('වාර පරීක්ෂණය'), grid: tr('වගු header'), unit: tr('කළු රාමුව'), kids: tr('ළමා'), modern: 'Tute', simple: tr('සරල') }
const HEADER = [['school', tr('පාසල / ආයතනය')], ['exam', tr('විභාගය')], ['grade', tr('ශ්‍රේණිය')], ['subject', tr('විෂය')], ['paperNo', tr('පත්‍ර අංකය (I, II)')], ['time', tr('කාලය')], ['code', tr('කේතය (උදා: 01 S I)')], ['marks', tr('මුළු ලකුණු')], ['topic', tr('පාඩම / මාතෘකාව')]]
// Lines only some of the header styles have a place for.
const MORE = { adv: [['school2', tr('ආයතනය (දෙවන භාෂාව)')], ['exam2', tr('විභාගය (දෙවන භාෂාව)')], ['subject2', tr('විෂය (දෙවන භාෂාව)')], ['time2', tr('කාලය (දෙවන භාෂාව)')], ['part', tr('කොටසේ නම (උදා: B කොටස - රචනා)')], ['reading', tr('අමතර කියවීම් කාලය')]], term: [['school2', tr('ආයතනය (දෙවන භාෂාව)')], ['exam2', tr('විභාගය (දෙවන භාෂාව)')], ['subject2', tr('විෂය (දෙවන භාෂාව)')], ['time2', tr('කාලය (දෙවන භාෂාව)')], ['reading', tr('අමතර කියවීම් කාලය')]], board: [['school2', tr('ආයතනය (දෙවන භාෂාව)')], ['exam2', tr('විභාගය (දෙවන භාෂාව)')], ['reading', tr('අමතර කියවීම් කාලය')]], model: [['by', tr('සැකසුවේ (ගුරුවරයාගේ නම)')]] }
// The second language comes right after the first.
const headerFields = (style) => { const more = MORE[style] || []; return [...HEADER.flatMap((f) => [f, ...more.filter(([k]) => k === f[0] + '2')]), ...more.filter(([k]) => !k.endsWith('2'))] }
const FIELD_NAMES = { ...Object.fromEntries([...HEADER, ...Object.values(MORE).flat()]), subject: tr('විෂය'), code: tr('කේතය'), paperNo: tr('පත්‍ර අංකය') }
const NUMBER_NAMES = { '': '1.', two: '01.', round: '(01)' }
const ROOM_NAMES = { axes: tr('ප්‍රස්තාර අක්ෂ'), graph: tr('ප්‍රස්තාර කොටු'), box: tr('හිස් කොටුවක්') }
const SPACE_NAMES = { dots: tr('තිත් ඉරි'), rule: tr('ඉරි'), guide: tr('අත් අකුරු පේළි'), squares: tr('කොටු දැල'), box: tr('හිස් කොටුවක්'), omr: tr('පිළිතුරු රවුම්') }
// | marks where the caret lands.
const TOOLS = [['x²', '^{|}'], ['x₂', '_{|}'], ['a/b', '\\frac{|}{}'], ['√', '\\sqrt{|}'], ['H₂O', '\\ce{|}'], ['—→', '\\arrow{|}{}'], ['⌬', '\\benzene{|}{}'], ['⇌', '⇌'], ...'× ÷ ± ° π θ λ μ Ω Δ ρ α β η ε ω ≤ ≥ ≠ ∞ → ∝'.split(' ').map((s) => [s, s])]
const move = (list, i, by) => { const j = i + by; if (j < 0 || j >= list.length) return list; const c = [...list]; [c[i], c[j]] = [c[j], c[i]]; return c }
const swap = (list, id, change) => list.map((x) => (x.id === id ? { ...x, ...change } : x))
const derived = (d) => [gradeLabel(d.header.grade, d.settings.lang), d.header.subject, d.header.paperNo, d.header.exam].filter(Boolean).join(' ').slice(0, 160)
const freshIds = (q) => ({ ...structuredClone(q), id: uid() })

function usedAssets(d) {
  const ids = assetIds([d.decor, d.sections]).add(d.settings.logo)
  for (const id of d.sections.flatMap((s) => [s.image?.asset, ...s.questions.flatMap((q) => [q.image?.asset, ...(q.optionImages || []), ...(q.parts || []).flatMap((p) => [p.image?.asset, ...(p.subs || []).map((x) => x.image?.asset)])])])) ids.add(id)
  return Object.fromEntries(Object.entries(d.assets).filter(([k]) => ids.has(k)))
}

function Picture({ image, assets, onFile, onChange, sides }) {
  const [library, setLibrary] = useState(false)
  if (!image) return <div className="row wrap"><label className="pick"><Ico name="image" size={17} /> {tr('පින්තූරයක් දාන්න')}<input type="file" accept="image/*" onChange={(e) => { if (e.target.files[0]) onFile(e.target.files[0]); e.target.value = '' }} /></label><button className="pick" onClick={() => setLibrary(true)}>{tr('මගේ uploads')}</button>{library && <LibraryDialog close={() => setLibrary(false)} onPick={async (u) => onFile(await urlToFile(u.url))} />}</div>
  return (
    <div className="picture">
      <img src={assets[image.asset]?.url} alt="" />
      <div className="grow">
        <label>{tr('ලොකුකම')} {image.w}%<input type="range" min="10" max={image.side === 'right' ? 60 : 100} value={image.w} onChange={(e) => onChange({ ...image, w: Number(e.target.value) })} /></label>
        <div className="row wrap">
          {sides && <><button aria-pressed={image.side === 'right'} onClick={() => onChange({ ...image, side: 'right', w: Math.min(image.w, 60) })}>{tr('දකුණු පැත්තේ')}</button><button aria-pressed={image.side !== 'right'} onClick={() => onChange({ ...image, side: 'below' })}>{tr('ප්‍රශ්නයට යටින්')}</button></>}
          <button onClick={() => onChange(null)}>{tr('අයින් කරන්න')}</button>
        </div>
      </div>
    </div>
  )
}

// What stands between a section's heading and its questions, and the room left for the student.
function Extras({ s, text, patch, assets, onFile, numberBox, onScan, onFloat }) {
  const [cropping, setCropping] = useState(false)
  const t = s.table
  const has = { passage: s.passage != null && s.passage !== false, words: s.words != null, table: Boolean(t), space: Boolean(s.space) }
  return (
    <div className="extras">
      {has.passage && <div className="extra"><div className="row"><b className="grow">{tr('ඡේදය / කවිය')}</b><label className="tick"><input type="checkbox" checked={Boolean(s.verse)} onChange={(e) => patch({ verse: e.target.checked })} /> {tr('කවියක්')}</label><button aria-label={tr('ඡේදය අයින් කරන්න')} onClick={() => patch({ passage: null })}>✕</button></div>
        {text(s.passage, (v) => patch({ passage: v }, 'passage'), { multiline: true, rows: 5, 'aria-label': tr('ඡේදය / කවිය'), placeholder: s.verse ? tr('පද දෙකක් අතර හිස් පේළියක් තියන්න') : '' })}</div>}
      {has.words && <div className="extra"><div className="row"><b className="grow">{tr('වචන කොටුව')}</b><button aria-label={tr('වචන කොටුව අයින් කරන්න')} onClick={() => patch({ words: null })}>✕</button></div>
        {text(s.words, (v) => patch({ words: v }, 'words'), { 'aria-label': tr('වචන කොටුව'), placeholder: tr('වචන අතරට / දාන්න') })}</div>}
      {t && <div className="extra"><div className="row"><b className="grow">{tr('වගුව')}</b>{numberBox(tr('පේළි'), t.rows, (rows) => patch({ table: { ...t, rows } }, 'rows'), 30)}<button aria-label={tr('වගුව අයින් කරන්න')} onClick={() => patch({ table: null })}>✕</button></div>
        <div className="row wrap">{t.head.map((x, i) => <div className="cell" key={i}>{text(x, (v) => patch({ table: { ...t, head: t.head.map((y, k) => (k === i ? v : y)) } }, 'head' + i), { 'aria-label': tr('තීරුව {0}', i + 1) })}</div>)}<button disabled={t.head.length >= 8} onClick={() => patch({ table: { ...t, head: [...t.head, ''] } })}>+ {tr('තීරුවක්')}</button><button disabled={t.head.length < 2} onClick={() => patch({ table: { ...t, head: t.head.slice(0, -1) } })}>− {tr('තීරුවක්')}</button></div>
        {t.rows > 0 && <details className="table-cells" open={t.cells.some((r) => r.some(Boolean))}><summary>{tr('කොටු ඇතුළේ ලියන්න')}</summary><div style={{ gridTemplateColumns: `repeat(${t.head.length}, minmax(90px, 1fr))` }}>{Array.from({ length: t.rows }, (_, r) => t.head.map((_, i) => <div key={r + '-' + i}>{text(t.cells[r]?.[i] || '', (v) => patch({ table: { ...t, cells: Array.from({ length: t.rows }, (_, y) => t.head.map((_, x) => (y === r && x === i ? v : t.cells[y]?.[x] || ''))) } }, 'cell' + r + i), { 'aria-label': tr('පේළිය {0}, තීරුව {1}', r + 1, i + 1) })}</div>))}</div></details>}</div>}
      {s.periodic && <div className="extra row"><b className="grow">Periodic Table</b><button aria-label={tr('මකන්න')} onClick={() => patch({ periodic: false })}>✕</button></div>}
      {s.image && <Picture image={s.image} assets={assets} onFile={onFile} onChange={(image) => patch({ image }, 'image')} />}
      {s.image && <div className="row wrap scan-tools">
        <button onClick={() => onScan(cleanScan)}>✨ {tr('Scan එක පැහැදිලි කරන්න')}</button>
        <button onClick={() => onScan(rotate)}>⟳ {tr('හරවන්න')}</button>
        {[['top', tr('උඩින් කපන්න')], ['bottom', tr('යටින් කපන්න')], ['left', tr('වමෙන් කපන්න')], ['right', tr('දකුණෙන් කපන්න')]].map(([side, name]) => <button key={side} onClick={() => onScan((url) => trim(url, side))}>✂ {name}</button>)}
        <button onClick={() => setCropping(true)}>▣ {tr('ඕන කොටස කපාගන්න')}</button>
        {cropping && <Crop url={assets[s.image.asset]?.url} close={() => setCropping(false)} onDone={(box) => { setCropping(false); onScan((url) => crop(url, box)) }} />}
        <button onClick={onFloat}>{tr('පිටුවේ ඕන තැනක තියන්න')}</button>
      </div>}
      {s.space && <div className="extra row wrap"><b>{tr('ලියන ඉඩ')}</b><select aria-label={tr('ලියන ඉඩ')} value={s.space.kind} onChange={(e) => patch({ space: { ...s.space, kind: e.target.value } })}>{SPACES.map((k) => <option key={k} value={k}>{SPACE_NAMES[k]}</option>)}</select>{numberBox(s.space.kind === 'omr' ? tr('ප්‍රශ්න ගණන') : tr('පේළි'), s.space.n, (n) => patch({ space: { ...s.space, n } }, 'space'), 60)}<button aria-label={tr('ලියන ඉඩ අයින් කරන්න')} onClick={() => patch({ space: null })}>✕</button></div>}
      <div className="row wrap add-extra">
        {!has.passage && <button onClick={() => patch({ passage: '' })}>+ {tr('ඡේදයක් / කවියක්')}</button>}{!has.words && <button onClick={() => patch({ words: '' })}>+ {tr('වචන කොටුවක්')}</button>}{!t && <button onClick={() => patch({ table: { head: ['', '', ''], rows: 4 } })}>+ {tr('වගුවක්')}</button>}{!s.space && <button onClick={() => patch({ space: { kind: 'dots', n: 5 } })}>+ {tr('ලියන ඉඩ')}</button>}
        {!s.image && <Picture image={null} assets={assets} onFile={onFile} />}
      </div>
    </div>
  )
}

export default function PaperStudio({ doc, setDoc, user, refreshUser, leaveRef, back, sinhala, toggleSinhala, switchDoc }) {
  const [error, setError] = useState('')
  const d = useDocument(doc, setDoc, (now) => ({ type: 'paper', title: now.title || derived(normalizePaper(now.data)), data: { ...now.data, assets: usedAssets(normalizePaper(now.data)) } }), setError)
  const paper = normalizePaper(doc.data)
  const { header, settings: set, sections, instructions, assets } = paper
  // Stays on the Projects list after opening something from it.
  const [tab, setTab] = useState(() => (sessionStorage.getItem('paperTab') === 'work' ? 'work' : doc.said ? 'check' : doc.template ? 'layout' : 'questions'))
  const [said, setSaid] = useState(doc.said || '') // what was just done to make this paper
  useEffect(() => { sessionStorage.removeItem('paperTab') }, [])
  const [open, setOpen] = useState(() => sections[0]?.questions[0]?.id || '')
  const [mobile, setMobile] = useState('edit')
  const [busy, setBusy] = useState(false)
  const [taking, setTaking] = useState('') // 'pdf' or 'word' while the download window is open
  const [sheets, setSheets] = useState(null) // what is being printed
  const [bulk, setBulk] = useState(null)
  const [aiPaper, setAiPaper] = useState(null)
  const [kept, setKept] = useState('')
  const [asTemplate, setAsTemplate] = useState(false)
  const problems = doc.template ? [] : paperProblems(paper)
  // The four steps of a paper, in the order they are done.
  const STEPS = [['questions', set.style === 'none' ? tr('කොටස්') : tr('ප්‍රශ්න'), 'pencil'], ['header', tr('මුල් කොටස'), 'text'], ['scheme', tr('පිළිතුරු'), 'check'], ['check', tr('බලලා ගන්න'), 'eye']]
  const goTab = (k) => { setSaid(''); setTab(k); setPicked(''); setMobile('edit'); form.current?.scrollTo(0, 0) }
  const remember = () => { setKept(''); const { style, border, borderColor, font, size, accent } = set; api('/mine', { method: 'PUT', body: { school: header.school, subject: header.subject, grade: header.grade, look: { style, border, borderColor, font, size, accent } } }).then(() => { setKept('yes'); refreshUser() }, (e) => setError(e.message)) }
  const [picked, setPicked] = useState('')
  // This paper becomes A. B is a new file with the same questions in another order.
  const makeAB = () => {
    const { a, b, fixed, still } = abPapers(d.latest.current.data, doc.title || derived(paper))
    edit(() => a)
    switchDoc(null, { type: 'paper', ...b, dirty: true, said: [
      tr('මේ තියෙන්නේ B paper එක. A paper එක “මගේ වැඩ” වල තියෙනවා.'),
      set.style === 'none' ? tr('මේ paper එකේ මුල් කොටසක් නැති නිසා A / B කියලා print වෙන්නේ නැහැ.') : '',
      still.length ? tr('ප්‍රශ්නයක වෙන ප්‍රශ්නයක අංකයක් තියෙන නිසා ප්‍රශ්න පිළිවෙල වෙනස් කළේ නැහැ. පිළිතුරු විතරක් මාරු කළා.') : '',
      fixed.length ? tr('ප්‍රශ්න {0}ක පිළිතුරු මාරු කළේ නැහැ. ඒවායේ එක පිළිතුරක් තව එකක් ගැන කියනවා.', fixed.length) : '',
    ].filter(Boolean).join('\n') })
  }
  const [sel, setSel] = useState('') // what is being placed on the page
  const [count, setCount] = useState(1)
  const [library, setLibrary] = useState('')
  const [bankSaid, setBankSaid] = useState('')
  const [bankKey, setBankKey] = useState(0)
  const [scale, setScale] = useState(0.7)
  const [zoom, setZoom] = useState(1)
  const field = useRef(null)
  const view = useRef(null)
  const form = useRef(null)
  leaveRef.current = d.leave

  // Always start from the newest data: uploads finish later than the click that began them.
  const edit = (fn, key) => d.commit(fn(normalizePaper(d.latest.current.data)), key)
  const patchSection = (id, change, key) => edit((p) => ({ ...p, sections: p.sections.map((s) => (s.id === id ? { ...s, ...(typeof change === 'function' ? change(s) : change) } : s)) }), key && id + key)
  const patchQ = (sid, qid, change, key) => patchSection(sid, (s) => ({ questions: s.questions.map((q) => (q.id === qid ? { ...q, ...(typeof change === 'function' ? change(q) : change) } : q)) }), key && qid + key)
  const patchPart = (sid, qid, pid, change, key) => patchQ(sid, qid, (q) => ({ parts: swap(q.parts, pid, change) }), key && pid + key)
  const setting = (change) => edit((p) => ({ ...p, settings: { ...p.settings, ...change } }), Object.keys(change)[0])
  const addQuestions = (sid, list, at) => { patchSection(sid, (s) => ({ questions: at === undefined ? [...s.questions, ...list] : [...s.questions.slice(0, at), ...list, ...s.questions.slice(at)] })); setOpen(list[0].id) }

  const upload = async (file, place) => {
    setError('')
    try {
      const id = uid()
      const a = await shrinkFile(file, 1100, 'paper')
      edit((p) => place({ ...p, assets: { ...p.assets, [id]: a } }, id, a))
    } catch (e) { setError(e.message) }
  }
  const inQ = (p, sid, qid, fn) => ({ ...p, sections: p.sections.map((s) => (s.id !== sid ? s : { ...s, questions: s.questions.map((q) => (q.id === qid ? fn(q) : q)) })) })
  const start = (id, a) => ({ asset: id, w: a.w > a.h * 1.6 ? 60 : 35, side: a.w > a.h * 1.6 ? 'below' : 'right' })
  // Room for a drawn answer in the marking scheme. x is a question or a section, put changes it.
  const answerPicture = (sid) => (x, put) => <Picture image={x.ansImage} assets={assets} onFile={(file) => upload(file, (p, id) => { const ansImage = { asset: id, w: 50 }; return x.id === sid ? { ...p, sections: swap(p.sections, sid, { ansImage }) } : { ...p, sections: p.sections.map((s) => ({ ...s, questions: swap(s.questions, x.id, { ansImage }) })) } })} onChange={(ansImage) => put({ ansImage }, 'ansImage')} />
  const toBank = (only) => { setBankSaid(''); saveToBank(bankItems(paper, only)).then((m) => { setBankSaid(m); setBankKey((k) => k + 1) }, (e) => setError(e.message)) }
  const imageFor = (sid, qid) => (file) => upload(file, (p, id, a) => inQ(p, sid, qid, (q) => ({ ...q, image: start(id, a) })))
  const sectionImage = (sid) => (file) => upload(file, (p, id) => ({ ...p, sections: p.sections.map((s) => (s.id === sid ? { ...s, image: { asset: id, w: 50 } } : s)) }))
  const catchImage = (e, onFile) => { const f = [...((e.clipboardData || e.dataTransfer)?.files || [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); e.stopPropagation(); onFile(f) } }

  // ---- questions, answers and pictures, placed on the page ----
  // What is chosen is named "part/question/..#what"; what = tp (the text), ap (answers) or pic.
  const patchAt = (of, fn, key) => edit((p) => {
    const [sid, qid, pid, xid] = of.split('/')
    const at = (list, id, f) => list.map((x) => (x.id === id ? f(x) : x))
    return { ...p, sections: at(p.sections, sid, (s) => (!qid ? fn(s) : { ...s, questions: at(s.questions, qid, (q) => (!pid ? fn(q) : { ...q, parts: at(q.parts, pid, (part) => (!xid ? fn(part) : { ...part, subs: at(part.subs, xid, fn) })) })) })) }
  }, key)
  const choose = (key) => {
    const [, qid] = key.split('#')[0].split('/')
    setSel(key); setPicked(''); setTab((t) => (t === 'layout' ? t : 'questions')); if (qid) setOpen(qid)
    if (key.endsWith('#box') && tab === 'questions') document.getElementById('s-' + key.split('#')[0])?.scrollIntoView({ block: 'start' })
  }
  const [selOf = '', what = ''] = sel.split('#')
  const node = () => {
    const [sid, qid, pid, xid] = selOf.split('/')
    let x = sections.find((s) => s.id === sid)
    if (qid) x = x?.questions.find((q) => q.id === qid)
    if (pid) x = x?.parts.find((p) => p.id === pid)
    if (xid) x = x?.subs.find((s) => s.id === xid)
    return x
  }
  const target = sel ? node() : null
  const chosen = what === 'pic' ? target?.image : target && (target[what] || {})
  const change = (next, key) => patchAt(selOf, (n) => (what === 'pic' ? { ...n, image: { ...n.image, ...next } } : { ...n, [what]: { ...n[what], ...next } }), key)
  const nudge = (dx, dy) => {
    const within = (v, low, high) => Math.min(high, Math.max(low, Math.round(v * 10) / 10))
    if (what === 'box') { const b = { x: 0, w: 100, gap: 0, ...chosen }; return change({ ...b, x: within(b.x + dx / 6, 0, 100 - b.w), gap: within(b.gap + dy, 0, 700) }, sel + 'n') }
    const y = within((Number(chosen.y) || 0) + dy, 0, 700)
    if (what !== 'pic') return change({ x: within((Number(chosen.x) || 0) + dx, -20, 500), y }, sel + 'n')
    // A picture moves across in % of its line, starting from where it is now.
    const w = Number(chosen.w) || 40
    const now = chosen.x ?? (chosen.align === 'left' ? 0 : chosen.align === 'right' ? 100 - w : (100 - w) / 2)
    change({ y, ...(dx && { x: within(now + dx / 6, 0, 100 - w), align: '', side: 'below' }) }, sel + 'n')
  }
  const home = () => change(what === 'pic' ? { x: null, y: 0, align: '' } : what === 'box' ? { x: 0, w: 100, gap: 0 } : { x: 0, y: 0, w: 0 })

  // ---- logo, stickers and pictures on the page ----
  const text = (value, onChange, rest) => <SInput value={value} onChange={onChange} {...rest} />
  const item = paper.decor.find((x) => x.id === picked)
  const setDecor = (id, change, key) => edit((p) => ({ ...p, decor: p.decor.map((x) => (x.id === id ? { ...x, ...change } : x)) }), key)
  const dropDecor = (id) => { edit((p) => ({ ...p, decor: p.decor.filter((x) => x.id !== id) })); setPicked('') }
  // New things go near the top right of the page being looked at, a little apart from each other.
  const addDecor = (what) => {
    const id = uid()
    const box = view.current?.getBoundingClientRect()
    const seen = box ? [...view.current.querySelectorAll('.a4')].findIndex((a) => a.getBoundingClientRect().bottom > box.top + box.height / 3) : 0
    edit((p) => ({ ...p, decor: [...p.decor, { page: Math.max(0, seen), x: 620 - (p.decor.length % 5) * 24, y: 70 + (p.decor.length % 8) * 30, w: 90, color: p.settings.accent, ...what, id }] }))
    setPicked(id)
  }
  const template = (questions) => run(async () => {
    const data = toTemplate(d.latest.current.data, questions)
    await api('/docs', { method: 'POST', body: { type: 'paper', template: true, title: (doc.title || derived(paper)).slice(0, 160), data: { ...data, assets: usedAssets(data) } } })
    setAsTemplate(true)
  })()
  const order = (up) => edit((p) => { const me = p.decor.find((x) => x.id === picked); const rest = p.decor.filter((x) => x.id !== picked); return { ...p, decor: up ? [...rest, me] : [me, ...rest] } })
  const addPicture = (file) => upload(file, (p, id, a) => ({ ...p, assets: p.assets, decor: [...p.decor, { id: uid(), kind: 'image', asset: id, page: 0, x: 580, y: 70, w: a.w > a.h ? 170 : 130 }] }))
  const addLogo = (file) => upload(file, (p, id) => ({ ...p, settings: { ...p.settings, logo: id } }))
  const fileInput = (label, onFile) => <label className="pick"><Ico name="upload" size={17} /> {label}<input type="file" accept="image/*" onChange={(e) => { if (e.target.files[0]) onFile(e.target.files[0]); e.target.value = '' }} /></label>

  const itemEditor = item && <ItemEditor item={item} paper={paper} names={FIELD_NAMES} count={count} text={text} change={setDecor} order={order} header={(k, v) => edit((p) => ({ ...p, header: { ...p.header, [k]: v } }), 'h' + k)}
    copy={() => addDecor({ ...item, x: item.x - 30, y: item.y + 30 })} drop={() => dropDecor(item.id)} />

  // A new sheet starts a part of its own, which can hold anything or be left empty.
  const addPage = () => { const s = { ...newSection('free', set.lang), newPage: true }; edit((p) => ({ ...p, sections: [...p.sections, s] })); setTab('questions'); requestAnimationFrame(() => document.getElementById('s-' + s.id)?.scrollIntoView({ block: 'start', behavior: 'smooth' })) }

  // ---- parts: added at the end, or dropped between others ----
  const goTo = (id) => setTimeout(() => {
    const el = document.getElementById('s-' + id)
    if (!el) return
    el.scrollIntoView({ block: 'start', behavior: 'smooth' })
    ;(el.querySelector('textarea') || el.querySelector('input:not([type])'))?.focus({ preventScroll: true })
  }, 60)
  const insertParts = (list, at, assetsToo) => {
    edit((p) => { const c = [...p.sections]; c.splice(at ?? c.length, 0, ...list); return { ...p, assets: { ...p.assets, ...assetsToo }, sections: c } })
    setTab('questions'); setOpen(list[0].questions[0]?.id || '')
  }
  const addPart = (kind, at) => {
    const s = PARTS[kind] ? { ...newSection('free', set.lang), ...PARTS[kind][2](set.lang) } : newSection(kind, set.lang)
    insertParts([s], at)
    goTo(s.id)
  }
  const addPhotos = async (files, at) => {
    const list = [...files].filter((f) => f.type.startsWith('image/')).slice(0, 20)
    if (!list.length) return
    setError(''); setBusy(true)
    const added = []; const pictures = {}
    try {
      for (const f of list) {
        const id = uid()
        pictures[id] = await shrinkFile(f, 1500, 'paper')
        added.push({ ...newSection('free', set.lang), image: { asset: id, w: fitWidth(pictures[id]) } })
      }
    } catch (e) { setError(e.message) }
    if (added.length) { insertParts(added, at, pictures); goTo(added[0].id) }
    setBusy(false)
  }
  const movePart = (id, at) => edit((p) => {
    const from = p.sections.findIndex((s) => s.id === id)
    if (from < 0) return p
    const c = [...p.sections]; const [s] = c.splice(from, 1)
    c.splice(at === undefined ? c.length : at > from ? at - 1 : at, 0, s)
    return { ...p, sections: c }
  })
  const scan = (s) => async (fn) => {
    setError(''); setBusy(true)
    try {
      const a = await fn(assets[s.image.asset].url); const id = uid()
      edit((p) => ({ ...p, assets: { ...p.assets, [id]: a }, sections: swap(p.sections, s.id, { image: { ...s.image, asset: id } }) }))
    } catch (e) { setError(e.message || tr('පින්තූරය වෙනස් කරන්න බැරි වුණා.')) }
    setBusy(false)
  }
  // Takes a picture out of the column of parts so it can be dragged anywhere on a page.
  const float = (s) => () => {
    const id = uid()
    const page = Math.max(0, [...view.current.querySelectorAll('.a4')].findIndex((a) => a.querySelector(`[data-section="${s.id}"]`)))
    const bare = s.type === 'free' && !s.title?.trim() && !s.passage && !s.words && !s.table && !s.space
    edit((p) => ({ ...p, sections: bare ? p.sections.filter((x) => x.id !== s.id) : swap(p.sections, s.id, { image: null }), decor: [...p.decor, { id, kind: 'image', asset: s.image.asset, page, x: 190, y: 250, w: 400 }] }))
    setPicked(id); setTab('decor')
  }

  // Where on the page something is being dragged to: before or after the part under the pointer.
  const marked = useRef(null)
  const unmark = () => { marked.current?.classList.remove('drop-before', 'drop-after'); marked.current = null }
  const spot = (e) => {
    const el = e.target.closest?.('.a4 [data-section]')
    if (!el) return {}
    const box = el.getBoundingClientRect()
    const after = e.clientY > box.top + box.height / 2
    return { el, after, at: sections.findIndex((s) => s.id === el.dataset.section) + (after ? 1 : 0) }
  }
  const takes = (e) => ['Files', 'text/x-block', 'text/x-section'].some((t) => e.dataTransfer.types.includes(t))
  const dragOver = (e) => {
    if (!takes(e)) return
    e.preventDefault(); unmark()
    const { el, after } = spot(e)
    if (el) { el.classList.add(after ? 'drop-after' : 'drop-before'); marked.current = el }
  }
  const drop = (e) => {
    if (!takes(e)) return
    e.preventDefault(); unmark()
    const { at } = spot(e)
    const kind = e.dataTransfer.getData('text/x-block'); const moved = e.dataTransfer.getData('text/x-section')
    if (moved) movePart(moved, at)
    else if (kind) addPart(kind, at)
    else addPhotos(e.dataTransfer.files, at)
  }
  // Ctrl+V with a copied picture, when the box in use has not taken it.
  useEffect(() => {
    const paste = (e) => { const files = e.clipboardData?.files; if (e.defaultPrevented || e.target.closest?.('.dialog')) return; if (files?.length) { e.preventDefault(); return addPhotos(files) }
      // Several questions copied at once are sorted into place, wherever they are pasted.
      if (tab !== 'questions') return
      const given = textFrom(e.clipboardData); const list = given.length > 30 ? readPaper(given).sections.flatMap((s) => s.questions) : []
      if (list.length > 1 || (list.length && (list[0].options?.length > 1 || !e.target.matches?.('input, textarea')))) { e.preventDefault(); setAiPaper({ first: 'paste', given }) } }
    window.addEventListener('paste', paste)
    return () => window.removeEventListener('paste', paste)
  })
  const photoInput = (label, icon, props) => <label className="pick" key={label}><Ico name={icon} size={21} />{label}<input type="file" accept="image/*" {...props} onChange={(e) => { addPhotos(e.target.files); e.target.value = '' }} /></label>

  // ---- symbols go into the box that was used last ----
  const insert = (snippet) => {
    const el = field.current
    if (!el?.isConnected) { setError(tr('මුලින් අකුරු ලියන කොටුවක් ඔබන්න.')); return }
    el.focus()
    const at = el.selectionStart; const chosen = el.value.slice(at, el.selectionEnd)
    const inside = inMath(el.value, at)
    const math = snippet.length > 1
    let s = chosen && math ? snippet.replace('|', chosen) : snippet
    const wrap = math && !inside
    if (wrap) s = `$${s}$`
    const caret = s.indexOf('|')
    el.setRangeText(s.replace('|', ''), at, el.selectionEnd, 'end')
    if (caret >= 0) el.setSelectionRange(at + caret, at + caret)
    const pos = el.selectionStart
    el.dispatchEvent(new Event('input', { bubbles: true }))
    requestAnimationFrame(() => { if (el.isConnected) el.setSelectionRange(pos, pos) })
  }

  // Spoken words go to the box used last, or else to the open question.
  const voiceField = () => {
    if (field.current?.isConnected) return field.current
    const el = form.current?.querySelector('.q-open textarea')
    if (!el) return null
    el.setSelectionRange(el.value.length, el.value.length)
    field.current = el
    return el
  }

  // ---- preview ----
  useLayoutEffect(() => {
    const el = view.current
    const fit = () => el.clientWidth && setScale(Math.min(1.25, (el.clientWidth - 40) / 794))
    const ro = new ResizeObserver(fit); ro.observe(el); fit()
    return () => ro.disconnect()
  }, [])
  const zoomTo = (z) => setZoom((now) => Math.min(4, Math.max(0.3, typeof z === 'function' ? z(now) : z)))
  const fitPage = () => zoomTo((view.current.clientHeight - 90) / 1123 / scale)
  // Ctrl + wheel (and the touchpad pinch) zooms the paper, not the whole browser; so do two fingers.
  useEffect(() => {
    const el = view.current
    const wheel = (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomTo((z) => z * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) / 300)) } }
    let apart = 0
    const gap = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
    const touch = (e) => {
      if (e.touches.length !== 2) { apart = 0; return }
      e.preventDefault()
      const now = gap(e)
      if (apart) { const by = now / apart; zoomTo((z) => z * by) }
      apart = now
    }
    const end = () => { apart = 0 }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('touchmove', touch, { passive: false })
    el.addEventListener('touchend', end)
    return () => { el.removeEventListener('wheel', wheel); el.removeEventListener('touchmove', touch); el.removeEventListener('touchend', end) }
  }, [])
  const pick = (b) => {
    setPicked(''); setSel('')
    setMobile('edit')
    if (tab === 'scheme') return document.getElementById('ms-' + (b.q || b.section))?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    if (b.q) { setTab('questions'); setOpen(b.q); requestAnimationFrame(() => document.getElementById('q-' + b.q)?.scrollIntoView({ block: 'nearest' })) }
    else setTab(b.section ? 'questions' : b.id === 'room' ? 'layout' : 'header')
  }
  useEffect(() => {
    const key = (e) => {
      if (picked && (e.key === 'Delete' || e.key === 'Backspace') && !e.target.matches('input, textarea, select')) { e.preventDefault(); return dropDecor(picked) }
      const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (chosen && arrow && !e.target.matches('input, textarea, select')) { e.preventDefault(); const by = e.shiftKey ? 16 : 3; return nudge(arrow[0] * by, arrow[1] * by) }
      if (item && arrow && !e.target.matches('input, textarea, select')) { e.preventDefault(); const by = e.shiftKey ? 16 : 2; return setDecor(item.id, { x: item.x + arrow[0] * by, y: item.y + arrow[1] * by }, item.id + 'n') }
      if (!(e.ctrlKey || e.metaKey)) return
      const k = e.key.toLowerCase()
      if (k === '=' || k === '+') { e.preventDefault(); zoomTo((z) => z * 1.2) }
      if (k === '-') { e.preventDefault(); zoomTo((z) => z / 1.2) }
      if (k === '0') { e.preventDefault(); zoomTo(1) }
      if (k === 's') { e.preventDefault(); d.save().catch(() => {}) }
      if (k === 'z' || k === 'y') { e.preventDefault(); if (k === 'y' || e.shiftKey) d.redo(); else d.undo() }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  const run = (fn) => async () => { setBusy(true); setError(''); try { await fn() } catch (e) { setError(e.message) } setBusy(false); refreshUser() }
  const word = (size) => run(async () => {
    const id = await d.save()
    const url = URL.createObjectURL(await api(`/docs/${id}/docx?size=${size}${tab === 'scheme' ? '&part=scheme' : ''}`, { blob: true }))
    download(url, `${(doc.title || derived(paper) || 'paper').replace(/[\\/:*?"<>|]+/g, ' ')}${tab === 'scheme' ? ' - marking scheme' : ''}.docx`)
    setTimeout(() => URL.revokeObjectURL(url), 10000)
    setTaking('')
  })()
  const pdf = (job) => run(async () => {
    await api('/exports', { method: 'POST', body: { kind: tab === 'scheme' ? 'PDF marking scheme' : 'PDF paper' } })
    setTaking(''); setSheets(job)
  })()

  const starts = startNumbers(paper)
  const numberBox = (label, value, onChange, max = 40) => <label className="mini">{label}<input type="number" min="0" max={max} value={value} onChange={(e) => onChange(e.target.value)} /></label>

  // What the student gets under a part: lines, or a place for a graph as tall as that many lines.
  const roomPick = (p, put) => <label className="mini"><select aria-label={tr('පිළිතුරු ඉඩ')} value={p.fill || ''} onChange={(e) => put({ fill: e.target.value, ...(e.target.value && (Number(p.lines) || 0) < 6 && { lines: 10 }), ...(!e.target.value && p.fill && { lines: 2 }) })}><option value="">{tr('තිත් ඉරි')}</option>{ROOMS.map((k) => <option key={k} value={k}>{ROOM_NAMES[k]}</option>)}</select></label>

  const question = (s, q, i, n) => (
    <div className="q-open" onPaste={(e) => catchImage(e, imageFor(s.id, q.id))} onDragOver={(e) => e.preventDefault()} onDrop={(e) => catchImage(e, imageFor(s.id, q.id))}>
      {text(q.text, (v) => patchQ(s.id, q.id, { text: v }, 'text'), { multiline: true, rows: 3, placeholder: tr('ප්‍රශ්නය ලියන්න'), 'aria-label': tr('ප්‍රශ්නය {0}', n) })}
      {q.text.includes('$') && <p className="live"><Rich>{q.text}</Rich></p>}
      {<Picture image={q.image} assets={assets} sides={set.cols === 1 && s.type !== 'match'} onFile={imageFor(s.id, q.id)} onChange={(image) => patchQ(s.id, q.id, { image }, 'image')} />}
      {s.type === 'mcq' && <>
        {(q.statements || []).map((x, k) => <div className="row" key={k}><span>{statementLabel(k)}</span>{text(x, (v) => patchQ(s.id, q.id, { statements: q.statements.map((y, m) => (m === k ? v : y)) }, 'st' + k), { 'aria-label': tr('ප්‍රකාශය {0}', k + 1) })}<button onClick={() => patchQ(s.id, q.id, { statements: q.statements.filter((_, m) => m !== k) })} aria-label={tr('මකන්න')}>✕</button></div>)}
        <div className="answers">
          <p className="note">{tr('නිවැරදි පිළිතුරේ අංකය ඔබන්න.')}</p>
          {q.options.map((o, k) => (
            <div className="row" key={k} onPaste={(e) => catchImage(e, (f) => upload(f, (p, id) => inQ(p, s.id, q.id, (y) => ({ ...y, optionImages: y.options.map((_, m) => (m === k ? id : y.optionImages?.[m] || null)) }))))}>
              <button className="right-answer" aria-pressed={q.correct === k + 1} aria-label={tr('නිවැරදි පිළිතුර {0}', k + 1)} onClick={() => patchQ(s.id, q.id, { correct: q.correct === k + 1 ? null : k + 1 })}>{k + 1}</button>
              {text(o, (v) => patchQ(s.id, q.id, { options: q.options.map((x, m) => (m === k ? v : x)) }, 'op' + k), { placeholder: tr('පිළිතුර {0}', k + 1), 'aria-label': tr('පිළිතුර {0}', k + 1) })}
              {q.optionImages?.[k] ? <button className="opt-pic" aria-label={tr('පින්තූරය අයින් කරන්න')} onClick={() => patchQ(s.id, q.id, { optionImages: q.optionImages.map((x, m) => (m === k ? null : x)) })}><img src={assets[q.optionImages[k]]?.url} alt="" />✕</button>
                : <label className="pick icon" title={tr('පිළිතුරට පින්තූරයක්')}><Ico name="image" size={17} /><input type="file" accept="image/*" aria-label={tr('පිළිතුරට පින්තූරයක්')} onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) upload(f, (p, id) => inQ(p, s.id, q.id, (y) => ({ ...y, optionImages: y.options.map((_, m) => (m === k ? id : y.optionImages?.[m] || null)) }))) }} /></label>}
            </div>
          ))}
          <div className="row wrap">
            <button disabled={q.options.length >= 6} onClick={() => patchQ(s.id, q.id, { options: [...q.options, ''] })}>{tr('+ පිළිතුරක්')}</button>
            <button disabled={q.options.length <= 2} onClick={() => patchQ(s.id, q.id, { options: q.options.slice(0, -1), optionImages: q.optionImages?.slice(0, -1) })}>{tr('− පිළිතුරක්')}</button>
            <button disabled={(q.statements || []).length >= 6} onClick={() => patchQ(s.id, q.id, { statements: [...(q.statements || []), ''] })}>{tr('+ (A)(B)(C) ප්‍රකාශයක්')}</button>
            <label className="mini">{tr('තීරු')}<select value={q.cols || 0} onChange={(e) => patchQ(s.id, q.id, { cols: Number(e.target.value) })}><option value="0">{tr('ඉබේම')}</option>{[1, 2, 3, 5].map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          </div>
        </div>
      </>}
      {s.type === 'multi' && <div className="answers">{q.statements.map((x, k) => <div className="row" key={k}><i>{responseLabel(k)}</i>{text(x, (v) => patchQ(s.id, q.id, { statements: q.statements.map((y, m) => (m === k ? v : y)) }, 'r' + k), { 'aria-label': tr('ප්‍රකාශය {0}', k + 1) })}</div>)}</div>}
      {s.type === 'pair' && text(q.answer, (v) => patchQ(s.id, q.id, { answer: v }, 'answer'), { multiline: true, rows: 2, placeholder: tr('දෙවන ප්‍රකාශය'), 'aria-label': tr('දෙවන ප්‍රකාශය') })}
      {s.type === 'match' && text(q.answer, (v) => patchQ(s.id, q.id, { answer: v }, 'answer'), { placeholder: tr('ගැළපෙන පිළිතුර (paper එකේ මාරු වී පෙන්වේ)'), 'aria-label': tr('ගැළපෙන පිළිතුර') })}
      {s.type === 'blank' && text(q.choices || '', (v) => patchQ(s.id, q.id, { choices: v }, 'choices'), { placeholder: tr('වරහන් තුළ තේරීම් (උදා: බ / භ)'), 'aria-label': tr('වරහන් තුළ තේරීම්') })}
      {s.type === 'short' && !s.inline && numberBox(tr('පිළිතුරු පේළි'), q.lines ?? 1, (lines) => patchQ(s.id, q.id, { lines }, 'lines'))}
      {hasParts(s.type) && <>
        {q.parts.map((p, k) => (
          <div className="part" key={p.id} onPaste={(e) => catchImage(e, (f) => upload(f, (y, id) => inQ(y, s.id, q.id, (z) => ({ ...z, parts: swap(z.parts, p.id, { image: { asset: id, w: 45 } }) }))))}>
            <div className="row"><b>{partLabel(k)}</b>{text(p.text, (v) => patchPart(s.id, q.id, p.id, { text: v }, 'text'), { multiline: true, rows: 2, 'aria-label': tr('කොටස {0}', partLabel(k)) })}<button aria-label={tr('කොටස මකන්න')} onClick={() => patchQ(s.id, q.id, { parts: q.parts.filter((x) => x.id !== p.id) })}>✕</button></div>
            <div className="row wrap tools">
              {numberBox(tr('පේළි'), p.lines, (lines) => patchPart(s.id, q.id, p.id, { lines }, 'lines'))}{roomPick(p, (change) => patchPart(s.id, q.id, p.id, change))}{numberBox(tr('ලකුණු'), p.marks, (marks) => patchPart(s.id, q.id, p.id, { marks }, 'marks'), 100)}
              <button onClick={() => patchPart(s.id, q.id, p.id, { subs: [...p.subs, { id: uid(), text: '', lines: p.lines || 0, marks: '', items: [] }] })}>{tr('+ (i) කොටසක්')}</button>
            </div>
            <Picture image={p.image} assets={assets} onFile={(f) => upload(f, (y, id) => inQ(y, s.id, q.id, (z) => ({ ...z, parts: swap(z.parts, p.id, { image: { asset: id, w: 45 } }) })))} onChange={(image) => patchPart(s.id, q.id, p.id, { image }, 'image')} />
            {p.subs.map((x, m) => { const sub = (change, key) => patchPart(s.id, q.id, p.id, { subs: swap(p.subs, x.id, change) }, x.id + key); return (
              <div className="row sub" key={x.id}><span>{subLabel(m)}</span>{text(x.text, (v) => sub({ text: v }, 'text'), { multiline: true, rows: 1, 'aria-label': tr('කොටස {0} {1}', partLabel(k), subLabel(m)) })}{numberBox(tr('පේළි'), x.lines, (lines) => sub({ lines }, 'lines'))}{roomPick(x, (change) => sub(change, 'fill'))}<button aria-label={tr('කොටස මකන්න')} onClick={() => patchPart(s.id, q.id, p.id, { subs: p.subs.filter((y) => y.id !== x.id) })}>✕</button>
                <div className="items">{x.items.map((t, n) => <div className="row" key={t.id}><span>{itemLabel(n)}</span>{text(t.text, (v) => sub({ items: swap(x.items, t.id, { text: v }) }, t.id), { multiline: true, rows: 1, 'aria-label': itemLabel(n) })}{numberBox(tr('පේළි'), t.lines, (lines) => sub({ items: swap(x.items, t.id, { lines }) }, t.id + 'l'))}<button aria-label={tr('කොටස මකන්න')} onClick={() => sub({ items: x.items.filter((y) => y.id !== t.id) })}>✕</button></div>)}
                  <button onClick={() => sub({ items: [...x.items, { id: uid(), text: '', lines: x.lines || 0 }] })}>{tr('+ I. කොටසක්')}</button></div></div>
            ) })}
          </div>
        ))}
        <button onClick={() => patchQ(s.id, q.id, { parts: [...q.parts, newPart(s.type === 'structured' ? 2 : 0)] })}>{tr('+ {0} කොටස', partLabel(q.parts.length))}</button>
      </>}
      {hasParts(s.type) && i > 0 && !set.unit && <label className="tick"><input type="checkbox" checked={Boolean(q.or)} onChange={(e) => patchQ(s.id, q.id, { or: e.target.checked })} /> {tr('කලින් ප්‍රශ්නය හෝ මේක හෝ (9(A) / 9(B) වගේ තේරීමක්)')}</label>}
      <label className="tick"><input type="checkbox" checked={Boolean(q.newPage)} onChange={(e) => patchQ(s.id, q.id, { newPage: e.target.checked })} /> {tr('මේ ප්‍රශ්නය අලුත් පිටුවකින් පටන් ගන්න')}</label>
      <div className="row wrap q-tools">
        {numberBox(tr('ලකුණු'), q.marks || '', (marks) => patchQ(s.id, q.id, { marks }, 'marks'), 100)}
        <button onClick={() => patchSection(s.id, (y) => ({ questions: move(y.questions, i, -1) }))} disabled={!i} aria-label={tr('උඩට')}>↑</button>
        <button onClick={() => patchSection(s.id, (y) => ({ questions: move(y.questions, i, 1) }))} disabled={i === s.questions.length - 1} aria-label={tr('යටට')}>↓</button>
        <button onClick={() => addQuestions(s.id, [freshIds(q)], i + 1)}>{tr('Copy එකක්')}</button>
        <button onClick={() => patchSection(s.id, (y) => ({ questions: y.questions.filter((x) => x.id !== q.id) }))}>{tr('මකන්න')}</button>
        <button onClick={() => toBank(q.id)}>{tr('බැංකුවට')}</button>
        <button className="primary" onClick={() => addQuestions(s.id, [newQuestion(s.type, q.options?.length)], i + 1)}>{tr('+ ඊළඟ ප්‍රශ්නය')}</button>
      </div>
    </div>
  )

  return (
    <div className="studio paper-studio" data-show={mobile}>
      <style>{'@page { size: A4; margin: 0; }'}</style>
      <header className={'studio-top' + (doc.template ? ' is-template' : '')}>
        <button className="back" onClick={back}><span aria-hidden="true">←</span> {tr('ආපසු')}</button>
        <button onClick={d.undo} disabled={!d.canUndo} aria-label="Undo" title="Ctrl + Z">↶</button>
        <button onClick={d.redo} disabled={!d.canRedo} aria-label="Redo" title="Ctrl + Y">↷</button>
        <input className="doc-title" aria-label={tr('Paper එකේ නම')} placeholder={(doc.template ? '' : derived(paper)) || tr('නමක් දෙන්න')} maxLength={160} value={doc.title || ''} onChange={(e) => setDoc({ ...doc, title: e.target.value, dirty: true })} />
        <span className="save-state" role="status">{d.status}</span>
        <button className="wide" onClick={toggleSinhala} title="Ctrl + M" aria-pressed={sinhala}>{sinhala ? tr('සිංහල typing') : 'English typing'}</button>
        <button className="only-small" onClick={() => setMobile(mobile === 'edit' ? 'view' : 'edit')}>{mobile === 'edit' ? tr('බලන්න') : tr('ලියන්න')}</button>
        <button className="solid" disabled={busy} onClick={() => setTaking('word')}>Word{!user.pro && <span className="pro-tag">Pro</span>}</button>
        <button className="gold" disabled={busy} onClick={() => setTaking('pdf')}>PDF</button>
      </header>
      {error && <p className="error studio-error" role="alert">{error} <button onClick={() => setError('')} aria-label={tr('වහන්න')}>✕</button></p>}
      <div className="paper-split">
        <nav className="paper-tabs" role="tablist" aria-orientation="vertical">{STEPS.map(([k, n, icon], i) => <button key={k} role="tab" className="step" aria-selected={tab === k} onClick={() => goTab(k)}><i aria-hidden="true">{k === 'check' && problems.some((x) => x.must) ? '!' : i + 1}</i><Ico name={icon} size={21} />{n}</button>)}<hr />{[['layout', tr('සැකැස්ම'), 'shapes'], ['bank', tr('බැංකුව'), 'book'], ['look', 'Design', 'palette'], ['decor', tr('සරසන්න'), 'spark'], ['work', tr('මගේ වැඩ'), 'folder']].map(([k, n, icon]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => goTab(k)}><Ico name={icon} size={21} />{n}</button>)}<a className="tab-help" href="/#/guide" target="_blank" rel="noreferrer"><Ico name="bulb" size={21} />{tr('උදව්')}</a></nav>
        <section className="paper-form" ref={form} onFocus={(e) => { if (e.target.matches('textarea, input:not([type]), input[type=text]')) field.current = e.target }}>
          {['questions', 'header', 'scheme'].includes(tab) && <div className="writing"><VoiceBar getField={voiceField} startLang={set.lang} /><details className="symbols-more"><summary>√ {tr('ගණිත සංකේත')}</summary><div className="symbols" role="toolbar" aria-label={tr('ගණිත සංකේත')}>{TOOLS.map(([n, s]) => <button key={n} onPointerDown={(e) => e.preventDefault()} onClick={() => insert(s)}>{n}</button>)}</div></details></div>}

          {tab === 'check' && said && <p className="bank-said said" role="status">{said}</p>}
          {tab === 'check' && <Check ab={canShuffle(paper) ? makeAB : null} problems={problems} pro={user.pro} busy={busy} pdf={() => setTaking('pdf')} word={() => setTaking('word')} scheme={() => goTab('scheme')}
            next={() => switchDoc(null, { type: 'paper', ...nextPaper(doc.data, doc.title || derived(paper)), dirty: true })}
            open={(x) => { goTab(x.tab); if (x.q) { setOpen(x.q); setTimeout(() => document.getElementById((x.tab === 'scheme' ? 'ms-' : 'q-') + x.q)?.scrollIntoView({ block: 'center' }), 80) } }} />}

          {tab === 'work' && <><h3>{tr('මගේ වැඩ')}</h3>
            <ProjectsPanel currentId={doc._id} onError={setError} onRenamed={(title) => setDoc((now) => ({ ...now, title }))}
              open={(id) => { sessionStorage.setItem('paperTab', 'work'); switchDoc(id) }} onNew={() => switchDoc(null, { type: 'paper', title: '', data: newBlank(set.lang) })} /></>}

          {tab === 'scheme' && <Scheme paper={paper} pro={user.pro} text={text} edit={edit} patchSection={patchSection} patchQ={patchQ} picture={(x, put) => answerPicture(x.questions ? x.id : '')(x, put)} />}

          {tab === 'bank' && <><h3>{tr('ප්‍රශ්න බැංකුව')}</h3>{bankSaid && <p className="bank-said" role="status">{bankSaid}</p>}
            <Bank key={bankKey} small onError={setError} useLabel={tr('Paper එකට දාන්න')} onUse={(items) => { const r = addFromBank(normalizePaper(d.latest.current.data), items); d.commit(r.paper); setTab('questions'); setOpen(r.first) }}>
              <button className="primary" onClick={() => toBank()}>{tr('මේ paper එකේ ප්‍රශ්න ඔක්කොම බැංකුවට')}</button></Bank></>}

          {tab === 'header' && <>
            <div className="fields">{headerFields(set.style).map(([k, label]) => <label key={k} className={['school', 'exam', 'school2', 'exam2', 'by'].includes(k) ? 'whole' : ''}>{label}{text(header[k], (v) => edit((p) => ({ ...p, header: { ...p.header, [k]: v } }), 'h' + k))}</label>)}</div>
            <div className="keep-mine"><p><b>{tr('මේ විස්තර මතක තියාගන්න')}</b><span>{tr('පන්තියේ නම, විෂය, ශ්‍රේණිය සහ design එක ඊළඟ papers වලට ඉබේම වැටෙනවා.')}</span></p><button className="primary" onClick={remember}>{kept ? '✓ ' + tr('මතක තියාගත්තා') : user.mine ? tr('අලුත් කරන්න') : tr('මතක තියාගන්න')}</button></div>
            <label className="tick"><input type="checkbox" checked={set.cover} onChange={(e) => setting({ cover: e.target.checked })} /> {tr('මුල් පිටුවක් (උපදෙස් සහ පරීක්ෂකගේ ලකුණු වගුව)')}</label>
            <label className="tick"><input type="checkbox" checked={set.name} onChange={(e) => setting({ name: e.target.checked })} /> {tr('නම සහ විභාග අංකය ලියන තැන')}</label>
            {!set.unit && <div className="row number-pick"><span>{tr('ප්‍රශ්න අංක')}</span>{NUMBERS.map((k) => <button key={k} aria-pressed={set.numbers === k} onClick={() => setting({ numbers: k })}>{NUMBER_NAMES[k]}</button>)}</div>}
            <div className="row wrap number-pick"><label className="mini">{tr('පළමු ප්‍රශ්නයේ අංකය')}<input type="number" min="1" max="99" value={set.start} onFocus={(e) => e.target.select()} onChange={(e) => setting({ start: Number(e.target.value) })} /></label><label className="mini">{tr('පළමු පිටුවේ අංකය')}<input type="number" min="1" max="99" value={set.page} onFocus={(e) => e.target.select()} onChange={(e) => setting({ page: Number(e.target.value) })} /></label></div>
            <h3>{tr('උපදෙස්')}</h3>
            {instructions.map((x, i) => <div className="row" key={i}>{text(x, (v) => edit((p) => ({ ...p, instructions: p.instructions.map((y, k) => (k === i ? v : y)) }), 'in' + i), { 'aria-label': tr('උපදෙස {0}', i + 1) })}<button aria-label={tr('මකන්න')} onClick={() => edit((p) => ({ ...p, instructions: p.instructions.filter((_, k) => k !== i) }))}>✕</button></div>)}
            <button onClick={() => edit((p) => ({ ...p, instructions: [...p.instructions, ''] }))}>{tr('+ උපදෙසක්')}</button>
          </>}

          {tab === 'look' && <>
            <h3>{tr('Paper එකේ විලාසය')}</h3>
            <div className="style-picks">{STYLES.map((k) => <button key={k} aria-pressed={set.style === k} onClick={() => setting({ style: k, ...(['unit', 'kids'].includes(k) && { unit: true }), ...(TERM.includes(k) && { unit: false }) })}><span className="style-shot" aria-hidden="true"><span><PaperPages data={{ header: paper.header, assets: {}, settings: { ...set, style: k, size: 16, logo: '', watermark: '', border: '' }, sections: [] }} first /></span></span>{STYLE_NAMES[k]}</button>)}</div>
            <h3>{tr('පාට')}</h3>
            <div className="choice">{COLOURS.map((c) => <button key={c} className="dot-pick" style={{ background: c }} aria-label={c} aria-pressed={set.accent === c} onClick={() => setting({ accent: c, borderColor: c })} />)}<input type="color" aria-label={tr('වෙන පාටක්')} value={set.accent} onChange={(e) => setting({ accent: e.target.value, borderColor: e.target.value })} /></div>
            <h3>{tr('පිටුවේ රාමුව')}</h3>
            <div className="choice">{BORDERS.map((b) => <button key={b} aria-pressed={set.border === b} onClick={() => setting({ border: b })}>{BORDER_NAMES[b]}</button>)}</div>
            <h3>{tr('අකුරු වර්ගය')}</h3>
            <div className="choice">{Object.entries(FONT_NAMES).map(([k, n]) => <button key={k} style={{ fontFamily: FONTS[k] }} aria-pressed={set.font === k} onClick={() => setting({ font: k })}>{n} · අආ Ab</button>)}</div>
            <h3>{tr('ආයතනයේ logo එක')}</h3>
            <div className="choice">{!user.pro ? <p className="note">{tr('Logo එක දාන්න Pro plan එක ඕන.')}</p> : set.logo && assets[set.logo] ? <><img src={assets[set.logo].url} alt="" style={{ height: 44 }} /><button onClick={() => setting({ logo: '' })}>{tr('අයින් කරන්න')}</button></> : <>{fileInput(tr('Logo එකක් upload කරන්න'), addLogo)}<button onClick={() => setLibrary('logo')}>{tr('මගේ uploads')}</button></>}</div>
            <div className="fields">
              <label>{tr('Paper එකේ භාෂාව')}<select value={set.lang} onChange={(e) => setting({ lang: e.target.value })}><option value="si">සිංහල</option><option value="en">English</option></select></label>
              <label>{tr('තීරු')}<select value={set.cols} onChange={(e) => setting({ cols: Number(e.target.value) })}><option value="1">{tr('එකයි')}</option><option value="2">{tr('දෙකයි')}</option></select></label>
              <label>{tr('අකුරු ලොකුකම')} {set.size}<input type="range" min="10" max="20" value={set.size} onChange={(e) => setting({ size: Number(e.target.value) })} /></label>
              <label className="whole">{tr('Watermark (පන්තියේ නම වගේ)')}{text(set.watermark, (v) => setting({ watermark: v }))}</label>
            </div>
            {[['unit', tr('ඒකක පරීක්ෂණ අංක: 01. සහ (i)')], ['continuous', tr('ප්‍රශ්න අංක කොටස් හරහා දිගටම')], ['name', tr('නම සහ විභාග අංකය ලියන තැන')], ['marksTable', tr('ලකුණු දාන වගුව')], ['noWrite', tr('"Do not write" තීරුව සහ ලකුණු රවුම් (ව්‍යුහගත)')], ['key', tr('අන්තිමට පිළිතුරු පිටුවක් (බහුවරණ)')]].map(([k, n]) => <label className="tick" key={k}><input type="checkbox" disabled={k === 'key' && !user.pro} checked={Boolean(set[k])} onChange={(e) => setting({ [k]: e.target.checked })} /> {n}{k === 'key' && !user.pro && <span className="pro-tag">Pro</span>}</label>)}
          </>}

          {tab === 'layout' && <>{item && itemEditor}<Layout paper={paper} template={doc.template} names={FIELD_NAMES} setting={setting} busy={busy} saved={asTemplate} save={template}
            add={(what) => addDecor({ y: 200 + (paper.decor.length % 8) * 26, color: '#000000', ...what })} ownHead={() => edit(ownHeader)} start={() => switchDoc(null, { type: 'paper', title: '', data: structuredClone(d.latest.current.data), dirty: true })}
            photo={fileInput(tr('Photo / Logo'), addPicture)} library={() => setLibrary('decor')} /></>}

          {tab === 'decor' && <>
            <p className="note">{tr('එකක් ඔබන්න. පිටුවේ ඒක ඇදලා ඕන තැනට ගෙනියන්න, කොන අල්ලලා ලොකු කරන්න.')}</p>
            {item && itemEditor}
            <h3>{tr('අකුරු stickers')}</h3>
            <div className="choice">{STICKER_WORDS.map(([si, en]) => <button key={en} onClick={() => addDecor({ kind: 'text', text: set.lang === 'en' ? en : si, w: 200, x: 520 })}>{set.lang === 'en' ? en : si}</button>)}<button onClick={() => addDecor({ kind: 'text', text: tr('මෙතන ලියන්න'), w: 200, x: 520 })}>+ {tr('මගේම අකුරු')}</button></div>
            <h3>{tr('පින්තූර')}</h3>
            <div className="choice">{fileInput(tr('පින්තූරයක් දාන්න'), addPicture)}<button onClick={() => setLibrary('decor')}>{tr('මගේ uploads')}</button></div>
            {DECOR_GROUPS.map(([name, list]) => <div key={name}><h3>{name}</h3><div className="decor-grid">{list.map((n) => <button key={n} title={n} aria-label={n} onClick={() => addDecor({ kind: 'icon', name: n })}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={DECOR[n]} /></svg></button>)}</div></div>)}
            <p className="note">{tr('මෙතන දාන සරසිලි PDF එකේ පේනවා. Word file එකට යන්නේ නැහැ.')}</p>
          </>}

          {tab === 'questions' && <>
            <button className="ai-open" onClick={() => setAiPaper({ first: 'paste' })}><Ico name="spark" size={20} /><span><b>{tr('ප්‍රශ්න paste කරන්න')}</b><small>{tr('ChatGPT, Gemini, Word වලින් copy කරලා. Ctrl + V එබුවත් ඇති.')}</small></span></button>
            <button className="ai-open" onClick={() => setAiPaper({ first: 'file' })}><Ico name="upload" size={20} /><span><b>{tr('Word / PDF upload')}</b><small>{tr('පරණ paper එකේ ප්‍රශ්න වෙන් වෙලා එනවා')}</small></span></button>
            <details className="add-sec" open={sections.length === 0 || undefined}><summary><b>{tr('කොටසක් දාන්න')}</b></summary>
              <p className="note">{tr('ඔබන්න, හරි page එකේ ඕන තැනට ඇදලා දාන්න.')}</p>
              <div className="tiles">
                {Object.entries(PARTS).filter(([k]) => k !== 'photo').map(([k, [name, icon]]) => <button key={k} draggable onDragStart={(e) => e.dataTransfer.setData('text/x-block', k)} onClick={() => addPart(k)}><Ico name={icon} />{name}</button>)}
                {photoInput(tr('Photo / Scan'), 'image', { multiple: true })}
                {photoInput(tr('Camera'), 'upload', { capture: 'environment' })}
                <button onClick={() => setLibrary('part')}><Ico name="layers" />{tr('මගේ uploads')}</button>
              </div>
              <h4>{tr('ප්‍රශ්න වර්ග')}</h4>
              <div className="tiles">{Object.entries(SECTION_TYPES).filter(([k]) => k !== 'free').map(([k, v]) => <button key={k} draggable onDragStart={(e) => e.dataTransfer.setData('text/x-block', k)} onClick={() => addPart(k)}><Ico name={SECTION_ICONS[k]} />{tr(v.label)}</button>)}</div>
              <button className="new-page" onClick={addPage}><Ico name="layers" /> {tr('+ අලුත් පිටුවක්')}</button>
            </details>
            {bankSaid && <p className="bank-said" role="status">{bankSaid} <button onClick={() => setBankSaid('')} aria-label={tr('වහන්න')}>✕</button></p>}
            {sections.map((s, si) => (
              <div className="sec" key={s.id} id={'s-' + s.id}>
                <div className="row sec-head"><b className="grow"><span className="sec-no">{s.type === 'free' ? <Ico name="spark" size={16} /> : sectionLabel(paper, si).replace('.', '') || si + 1}</span>{s.type === 'free' ? freeName(s) : tr(SECTION_TYPES[s.type].label)} {s.type !== 'free' && <small>({s.questions.length})</small>}</b>
                  <button onClick={() => edit((p) => ({ ...p, sections: move(p.sections, si, -1) }))} disabled={!si} aria-label={tr('කොටස උඩට')}>↑</button><button onClick={() => edit((p) => ({ ...p, sections: move(p.sections, si, 1) }))} disabled={si === sections.length - 1} aria-label={tr('කොටස යටට')}>↓</button>
                  <button onClick={() => window.confirm(tr('මේ කොටස මකන්නද?')) && edit((p) => ({ ...p, sections: p.sections.filter((x) => x.id !== s.id) }))} aria-label={tr('කොටස මකන්න')}>✕</button></div>
                <div className="row">{text(s.title, (v) => patchSection(s.id, { title: v }, 'title'), { 'aria-label': tr('කොටසේ උපදෙස') })}<label className="mini">{tr('ලකුණු')}<input className="wide-mark" value={s.marks || ''} maxLength={30} placeholder={set.unit ? '2 x 5 = 10' : ''} onChange={(e) => patchSection(s.id, { marks: e.target.value }, 'marks')} /></label></div>
                <label className="tick"><input type="checkbox" checked={Boolean(s.newPage)} onChange={(e) => patchSection(s.id, { newPage: e.target.checked })} /> {tr('අලුත් පිටුවකින් පටන් ගන්න')}</label>
                <details className="more-extras" open={s.type === 'free' || s.type === 'task' || s.passage != null && s.passage !== false || s.words != null || Boolean(s.table || s.space || s.image)}><summary>+ {tr('ඡේද, වගු, පින්තූර, ලියන ඉඩ')}</summary>
                  <Extras onScan={scan(s)} onFloat={float(s)} s={s} text={text} assets={assets} numberBox={numberBox} patch={(change, key) => patchSection(s.id, change, key)} onFile={sectionImage(s.id)} />
                </details>
                {s.type === 'short' && <label className="tick"><input type="checkbox" checked={Boolean(s.inline)} onChange={(e) => patchSection(s.id, { inline: e.target.checked })} /> {tr('ප්‍රශ්නය ඉස්සරහම තිත් ඉර')}</label>}
                {s.questions.map((q, i) => { const n = questionLabel(paper, starts[si], i, s).replace(/\.$/, ''); const on = open === q.id; return (
                  <div key={q.id} id={'q-' + q.id} className={'q-card' + (on ? ' on' : '')}>
                    <button className="q-line" aria-expanded={on} onClick={() => setOpen(on ? '' : q.id)}><b>{questionLabel(paper, starts[si], i, s)}</b><span className="grow">{q.text ? <Rich>{q.text.split('\n')[0]}</Rich> : <em>{tr('හිස් ප්‍රශ්නයක්')}</em>}</span>{q.image && <Ico name="image" size={16} />}{q.correct && <small>({q.correct})</small>}</button>
                    {on && question(s, q, i, n)}
                  </div>
                ) })}
                {(s.type === 'task' || s.passage || s.table || s.image || s.type === 'match') && <button onClick={() => toBank(s.id)}>{tr('මේ මුළු කොටසම බැංකුවට')}</button>}
                {s.type !== 'task' && s.type !== 'free' && <div className="row wrap"><button onClick={() => addQuestions(s.id, [newQuestion(s.type, s.questions.at(-1)?.options?.length)])}>{tr('+ ප්‍රශ්නයක්')}</button>
                  {s.type === 'mcq' && <><button onClick={() => addQuestions(s.id, Array.from({ length: 10 }, () => newQuestion('mcq', s.questions.at(-1)?.options?.length)))}>{tr('+ ප්‍රශ්න 10ක්')}</button><button onClick={() => setBulk({ id: s.id, text: '' })}>{tr('එක පාර paste කරන්න')}</button></>}</div>}
              </div>
            ))}
          </>}

          {STEPS.slice(0, 3).map(([k], i) => tab === k && <div className="next-step" key={k}><button className="primary" onClick={() => goTab(STEPS[i + 1][0])}>{tr('ඊළඟට')}: {STEPS[i + 1][1]} →</button></div>)}
        </section>

        <section className="paper-view" ref={view} aria-label={tr('Paper එක')} onDragOver={dragOver} onDrop={drop} onDragLeave={unmark} onDragEnd={unmark}>
          <div className="zoomer"><span className="which" role="group" aria-label={tr('බලන දේ')}><button aria-pressed={tab !== 'scheme'} onClick={() => tab === 'scheme' && setTab('questions')}>Paper</button><button aria-pressed={tab === 'scheme'} onClick={() => { setTab('scheme'); setSel(''); setPicked('') }}>Marking scheme</button></span><span className="p-pages">{tr('පිටු {0}', count)}</span>{tab !== 'scheme' && <button onClick={addPage}>{tr('+ අලුත් පිටුවක්')}</button>}<button aria-label={tr('පොඩි කරන්න')} title="Ctrl + −" onClick={() => zoomTo(zoom / 1.2)}>−</button>
            <input type="range" min="30" max="400" value={Math.round(zoom * 100)} aria-label="Zoom" onChange={(e) => zoomTo(Number(e.target.value) / 100)} />
            <button aria-label={tr('ලොකු කරන්න')} title="Ctrl + +" onClick={() => zoomTo(zoom * 1.2)}>+</button><span className="p-pages">{Math.round(scale * zoom * 100)}%</span>
            <button title="Ctrl + 0" onClick={() => zoomTo(1)}>{tr('පළලට')}</button><button onClick={fitPage}>{tr('මුළු පිටුව')}</button></div>
          {!sections.length && <p className="drop-hint">{tr('හිස් document එකක්. කොටසක් හරි photo / scan එකක් හරි මේ පිටුවට ඇදලා දාන්න.')}</p>}
          {chosen && tab !== 'scheme' && <div className="pic-bar">
            <b>{what === 'box' ? tr('කොටස') : what === 'pic' ? tr('පින්තූරය') : what === 'ap' ? tr('පිළිතුරු') : tr('ප්‍රශ්නය')}</b>
            {[['←', -8, 0, tr('වමට')], ['↑', 0, -8, tr('උඩට')], ['↓', 0, 8, tr('යටට')], ['→', 8, 0, tr('දකුණට')]].map(([n, x, y, name]) => <button key={n} aria-label={name} title={name} onClick={() => nudge(x, y)}>{n}</button>)}
            {what === 'pic' && <>{[['left', tr('වමට')], ['', tr('මැදට')], ['right', tr('දකුණට')]].map(([k, n]) => <button key={k} aria-pressed={chosen.x == null && (chosen.align || '') === k} onClick={() => change({ align: k, x: null })}>{n}</button>)}
              <button disabled={!chosen.r} onClick={() => change({ r: null })}>{tr('මුල් හැඩය')}</button></>}
            {what !== 'pic' && <label className="mini">{tr('පළල')}<input type="range" min={what === 'box' ? 25 : 60} max={what === 'box' ? 100 - (chosen.x || 0) : 680} value={chosen.w || (what === 'box' ? 100 : 680)} onChange={(e) => change(what === 'box' ? { x: 0, gap: 0, ...chosen, w: Number(e.target.value) } : { w: Number(e.target.value) }, sel + 'w')} /></label>}
            <button onClick={home}>{tr('මුල් තැන')}</button>
            <button onClick={() => setSel('')}>✓ {tr('හරි')}</button>
          </div>}
          <div className="paper-zoom" style={{ zoom: scale * zoom }}><PaperPages key={tab === 'scheme' ? 'scheme' : 'paper'} scheme={tab === 'scheme'} movable={tab !== 'scheme'} free={!user.pro} data={doc.data} onPick={pick} active={tab === 'questions' ? open : ''} onPages={setCount} pageEdit={tab === 'scheme' ? null : { selected: sel, select: choose, change: patchAt, room: (room, key) => edit((p) => ({ ...p, settings: { ...p.settings, room } }), key), roomName: tr('ප්‍රශ්න මෙතනින් පටන් ගන්නවා') }} decorEdit={tab === 'scheme' ? null : { selected: picked, names: sheets ? undefined : FIELD_NAMES, select: (id) => { setPicked(id); setSel(''); setTab((t) => (t === 'layout' || isLayout(paper.decor.find((x) => x.id === id)) ? 'layout' : 'decor')) }, change: setDecor }} /></div>
        </section>
      </div>
      {taking && <Take first={taking} count={count} scheme={tab === 'scheme'} user={user} busy={busy} close={() => setTaking('')} onPdf={pdf} onWord={word} />}
      {sheets && <Sheets job={sheets} done={() => setSheets(null)} />}
      {library && <LibraryDialog close={() => setLibrary('')} onPick={async (u) => { const f = await urlToFile(u.url); if (library === 'logo') addLogo(f); else if (library === 'part') addPhotos([f]); else addPicture(f); setLibrary('') }} />}
      {aiPaper && <AiPaper inside {...aiPaper} lang={set.lang} start={{ ...paper.header, lang: set.lang }} close={() => setAiPaper(null)} doneLabel={tr('Paper එකට දාන්න')} onDone={(got) => {
        setAiPaper(null)
        // A first section nobody has written in makes way.
        edit((p) => {
          const list = p.sections.filter((s) => s.type === 'free' || s.type === 'task' || s.passage || s.words || s.table || s.image || s.questions.some((q) => q.image || q.text?.trim() || q.options?.some(Boolean) || q.parts?.some((x) => x.text?.trim() || x.image) || q.statements?.some(Boolean)))
          // More of a kind that is already there joins it.
          for (const g of got.sections) { const at = list.findLastIndex((s) => s.type === g.type && !s.passage && !s.words && !s.table && !s.image); if (at < 0) list.push(g); else list[at] = { ...list[at], questions: [...list[at].questions, ...g.questions] } }
          return { ...p, assets: { ...p.assets, ...got.assets }, header: { ...p.header, ...Object.fromEntries(Object.entries(got.header).filter(([k, v]) => v && !p.header[k])) }, sections: list }
        })
        setOpen(got.sections[0].questions[0].id)
      }} />}
      {bulk && <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && setBulk(null)}><form className="dialog big" role="dialog" aria-modal="true" onSubmit={(e) => { e.preventDefault(); const list = parseQuestions(bulk.text); if (list.length) addQuestions(bulk.id, list); setBulk(null) }}>
        <button type="button" className="shut" onClick={() => setBulk(null)} aria-label={tr('වහන්න')}>✕</button>
        <h2>{tr('ප්‍රශ්න එක පාර paste කරන්න')}</h2>
        <p className="note">{tr('Word වලින් හරි වෙන තැනකින් හරි copy කරලා මෙතන දාන්න. මේ විදිහට තිබුණොත් ප්‍රශ්න සහ පිළිතුරු වෙන් වෙනවා:')}</p>
        <pre>{tr('1. ප්‍රශ්නය\n(1) පිළිතුර  (2) පිළිතුර  (3) පිළිතුර')}</pre>
        <textarea rows="10" autoFocus aria-label={tr('ප්‍රශ්න')} value={bulk.text} onChange={(e) => setBulk({ ...bulk, text: e.target.value })} />
        <button className="gold" disabled={!bulk.text.trim()}>{tr('ප්‍රශ්න {0}ක් දාන්න', parseQuestions(bulk.text).length)}</button>
      </form></div>}
    </div>
  )
}
