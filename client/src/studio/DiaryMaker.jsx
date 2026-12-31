import { useEffect, useMemo, useRef, useState } from 'react'
import { tr, lang as site } from '../i18n.js'
import { loadFonts } from '../canvas.js'
import SInput from '../SInput.jsx'
import { LibraryDialog, addToLibrary } from '../Library.jsx'
import { countOf } from '../../../shared/diary.js'
import { SIZES } from '../../../shared/sheets.js'
import { ColorSets, PageThumb } from './DesignThumb.jsx'
import { COVERS, DIARY_SIZES, INSIDE, KINDS, ORDER, backPage, coverPage, insidePage, wrapUp } from './diary.js'
import { TOONS, processed } from './photo.js'
import { loadImage, shrinkFile } from './render.js'
import { Ico } from './shapes.jsx'

const say = (x) => (site === 'en' ? x.en : x.si)

// The owner's photo in each drawing style.
function LookPick({ url, value, onPick }) {
  const box = useRef(null)
  useEffect(() => {
    let live = true
    loadImage(url).then((img) => {
      if (!live) return
      for (const c of box.current.querySelectorAll('canvas')) {
        const e = { look: c.dataset.look, lookAmt: 100 }; const p = processed(img, e, 320); const s = Math.max(c.width / p.width, c.height / p.height)
        c.getContext('2d').drawImage(p, (c.width - p.width * s) / 2, (c.height - p.height * s) * 0.3, p.width * s, p.height * s)
      }
    }, () => {})
    return () => { live = false }
  }, [url])
  return <div className="dy-looks" ref={box}>{[['none', tr('Photo එකම')], ...TOONS].map(([k, name]) => <button type="button" key={k} aria-pressed={value === k} onClick={() => onPick(k)}><canvas data-look={k} width="150" height="150" aria-hidden="true" /><span>{name}</span></button>)}</div>
}

// Makes a whole diary: a cover with the owner's picture and the inside pages that are ticked.
export default function DiaryMaker({ user, onDone, onError }) {
  const next = new Date().getFullYear() + (new Date().getMonth() > 8 ? 1 : 0)
  const [o, setO] = useState({ size: 'A5', lang: site === 'en' ? 'en' : 'si', year: next, color: 'jade', name: user.name || '', title: '', line: '', motto: '', photo: '', look: 'cartoon', lookAmt: 100, zoom: 1, fy: 30 })
  const [cover, setCover] = useState('royal')
  const [who, setWho] = useState('student')
  const [on, setOn] = useState(KINDS.student.on)
  const [at, setAt] = useState(0)
  const [ready, setReady] = useState(false)
  const [pick, setPick] = useState(false)
  const [busy, setBusy] = useState(false)
  const file = useRef(null)
  const set = (change) => { setO((now) => ({ ...now, ...change })); setAt(0) }
  useEffect(() => { loadFonts().then(() => setReady(true)) }, [])

  const good = Number.isInteger(o.year) && o.year >= 2000 && o.year <= 2100
  const use = useMemo(() => ({ ...o, year: good ? o.year : next }), [o, good, next])
  const all = useMemo(() => (ready ? Object.fromEntries(Object.keys(COVERS).map((k) => [k, coverPage(k, use)])) : null), [ready, use])
  // The inside does not change with the cover picture, so it is not made again for it.
  const { photo, look, lookAmt, zoom, fy, ...rest } = use
  const plain = JSON.stringify(rest)
  const inner = useMemo(() => (ready ? Object.fromEntries(ORDER.map((k) => [k, insidePage(k, k === 'owner' ? use : JSON.parse(plain))])) : null), [ready, plain, use]) // eslint-disable-line react-hooks/exhaustive-deps
  const design = useMemo(() => (all ? wrapUp(use, [all[cover], ...ORDER.filter((k) => on.includes(k)).map((k) => inner[k]), backPage(use)]) : null), [all, inner, on, cover, use])
  const page = design?.pages[Math.min(at, design.pages.length - 1)]
  const sheets = design ? countOf(design.pages) : 0
  const daily = on.includes('day')

  const take = async (f) => {
    if (!f) return
    setBusy(true)
    try { set({ photo: (await shrinkFile(f)).url, zoom: 1, fy: 30 }); addToLibrary(f).catch(() => {}); if (cover === 'plain') setCover('royal') } catch (e) { onError(e.message) }
    setBusy(false)
  }
  const field = (k, label, hint) => <label>{label}<SInput maxLength={60} placeholder={hint} value={o[k]} onChange={(e) => set({ [k]: e.target.value })} /></label>
  const flip = (by) => setAt((n) => Math.max(0, Math.min(design.pages.length - 1, Math.min(n, design.pages.length - 1) + by)))

  return (
    <div className="dy">
      <h1>{tr('Diary / Planner හදන්න')}</h1>
      <p className="note">{tr('Photo එකක් දාලා cartoon cover එකක් හදන්න. ඇතුළේ පිටු තෝරන්න. පස්සේ හැම අකුරක්ම, පාටක්ම වෙනස් කරන්න පුළුවන්.')}</p>
      <div className="dy-body">
        <div className="dy-form">
          <section>
            <h2>1. {tr('ඔබේ photo එක')}</h2>
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { take(e.target.files[0]); e.target.value = '' }} />
            <div className="row wrap"><button type="button" className="primary" disabled={busy} onClick={() => file.current.click()}><Ico name="upload" size={18} /> {o.photo ? tr('වෙන photo එකක්') : tr('Photo එකක් දාන්න')}</button><button type="button" onClick={() => setPick(true)}>{tr('මගේ uploads වලින්')}</button></div>
            {o.photo ? <>
              <LookPick url={o.photo} value={o.look} onPick={(k) => set({ look: k })} />
              {o.look !== 'none' && <label>{tr('Cartoon ගතිය')} {o.lookAmt}%<input type="range" min="20" max="100" step="10" value={o.lookAmt} onChange={(e) => set({ lookAmt: Number(e.target.value) })} /></label>}
              <div className="dy-two"><label>{tr('ළං කරන්න')}<input type="range" min="1" max="3" step="0.1" value={o.zoom} onChange={(e) => set({ zoom: Number(e.target.value) })} /></label><label>{tr('උඩට / පහළට')}<input type="range" min="0" max="100" value={o.fy} onChange={(e) => set({ fy: Number(e.target.value) })} /></label></div>
              <p className="note">{tr('Cartoon එක හැදෙන්නේ ඔබේ computer / phone එකේමයි. AI service එකකට photo එක යවන්නේ නැහැ.')}</p>
            </> : <p className="note">{tr('මූණ ළඟින් පේන, එළිය හොඳ photo එකක් හොඳයි.')}</p>}
          </section>
          <section>
            <h2>2. {tr('Cover එක')}</h2>
            <div className="dy-covers">{Object.entries(COVERS).map(([k, c]) => <button type="button" key={k} aria-pressed={cover === k} onClick={() => { setCover(k); setAt(0) }}>{all ? <PageThumb design={design} page={all[k]} width={160} /> : <i />}<span>{say(c)}</span></button>)}</div>
            <h3>{tr('පාට')}</h3>
            <ColorSets value={o.color} onChange={(color) => set({ color })} />
            <div className="dy-two">
              {field('title', tr('මාතෘකාව'), o.lang === 'en' ? 'My diary' : 'මගේ දිනපොත')}{field('name', tr('නම'), user.name)}
              {field('line', tr('පාසල / පන්තිය'), '')}{field('motto', tr('පිටිපස්සේ වදනක්'), '')}
            </div>
          </section>
          <section>
            <h2>3. {tr('ඇතුළේ පිටු')}</h2>
            <div className="row wrap">{Object.entries(KINDS).map(([k, v]) => <button type="button" key={k} aria-pressed={who === k} onClick={() => { setWho(k); setOn(v.on) }}>{say(v)}</button>)}</div>
            <div className="dy-inside">{ORDER.map((k) => <label key={k} className="tick"><input type="checkbox" checked={on.includes(k)} onChange={(e) => { setOn(e.target.checked ? [...on, k] : on.filter((x) => x !== k)); setWho('') }} /><Ico name={INSIDE[k].icon} size={18} /><span>{say(INSIDE[k])}</span>{inner?.[k].repeat && <small>× {inner[k].repeat.n}</small>}</label>)}</div>
          </section>
          <section>
            <h2>4. {tr('ප්‍රමාණය')}</h2>
            <div className="dy-three">
              <label>{tr('පොතේ ප්‍රමාණය')}<select value={o.size} onChange={(e) => set({ size: e.target.value })}>{Object.keys(DIARY_SIZES).map((k) => <option key={k} value={k}>{k} ({SIZES[k].join(' × ')} mm)</option>)}</select></label>
              <label>{tr('වර්ෂය')}<input type="number" min="2000" max="2100" value={o.year || ''} aria-invalid={!good} onChange={(e) => set({ year: Number(e.target.value) })} /></label>
              <label>{tr('පොතේ භාෂාව')}<select value={o.lang} onChange={(e) => set({ lang: e.target.value })}><option value="si">සිංහල</option><option value="en">English</option></select></label>
            </div>
          </section>
        </div>
        <aside className="dy-show">
          <div className="dy-page">{page && <PageThumb key={page.id} design={design} page={page} width={640} />}</div>
          {design && <div className="row dy-flip"><button type="button" onClick={() => flip(-1)} disabled={!at} aria-label={tr('කලින් පිටුව')}>←</button><span>{Math.min(at, design.pages.length - 1) + 1} / {design.pages.length}{page.repeat && ` (× ${page.repeat.n})`}</span><button type="button" onClick={() => flip(1)} disabled={at >= design.pages.length - 1} aria-label={tr('ඊළඟ පිටුව')}>→</button></div>}
          <p><b>{tr('සම්පූර්ණ පොත: පිටු {0}', sheets)}</b></p>
          {daily && <p className="note">{tr('දිනපතා පිටුව edit කරන්නේ එක පාරයි. දවස් ඔක්කොටම දිනය ඉබේම වැටෙනවා.')}</p>}
          <button type="button" className="gold" disabled={!design || !good || busy} onClick={() => onDone(design, `${o.title || (o.lang === 'en' ? 'Diary' : 'දිනපොත')} ${o.year}`)}>{tr('Diary එක හදන්න')}</button>
        </aside>
      </div>
      {pick && <LibraryDialog onPick={(u) => { set({ photo: u.url, zoom: 1, fy: 30 }); if (cover === 'plain') setCover('royal') }} close={() => setPick(false)} />}
    </div>
  )
}

// In the editor: more inside pages, and the dates of a page that repeats.
export function DiaryPanel({ design, page, at, setAt, onAdd, onRepeat }) {
  const mine = design.diary || {}
  const [o, setO] = useState({ lang: mine.lang || (site === 'en' ? 'en' : 'si'), color: mine.color || 'jade', year: mine.year || new Date().getFullYear() })
  const size = mine.size || 'A5'; const r = page.repeat
  const tall = design.h / design.w > 1.3 && design.h / design.w < 1.5
  return (
    <div className="dy-panel">
      {r && <section className="dy-repeat"><b>{tr('මේ පිටුව {0} වතාවක් එනවා', r.n)}</b>
        <label>{tr('වතාවන් ගණන')}<input type="number" min="1" max="400" value={r.n || ''} onChange={(e) => onRepeat({ ...r, n: Math.min(400, Math.max(0, Math.floor(Number(e.target.value)) || 0)) })} onBlur={() => !r.n && onRepeat({ ...r, n: 1 })} /></label>
        {r.kind !== 'copy' && <label>{tr('පටන් ගන්න දිනය')}<input type="date" value={r.from} onChange={(e) => e.target.value && onRepeat({ ...r, from: e.target.value })} /></label>}
        {r.n > 1 && <label>{tr('බලන්න')}: {at + 1} / {r.n}<input type="range" min="0" max={r.n - 1} value={at} onChange={(e) => setAt(Number(e.target.value))} /></label>}
        <p className="note">{tr('{date}, {day}, {month} වගේ වචන තියෙන තැන්වලට දිනය ඉබේම වැටෙනවා.')}</p></section>}
      {page.els.some((e) => e.type === 'image' && !e.asset) && <p className="note">{tr('අළු පාට කොටුවක් දෙපාරක් ඔබලා ඔබේ photo එකක් දාන්න.')}</p>}
      <h3>{tr('පිටුවක් එකතු කරන්න')}</h3>
      {tall ? <><ColorSets value={o.color} onChange={(color) => setO({ ...o, color })} />
        <div className="dy-two"><label>{tr('වර්ෂය')}<input type="number" min="2000" max="2100" value={o.year || ''} onChange={(e) => setO({ ...o, year: Number(e.target.value) })} /></label><label>{tr('භාෂාව')}<select value={o.lang} onChange={(e) => setO({ ...o, lang: e.target.value })}><option value="si">සිංහල</option><option value="en">English</option></select></label></div>
        <div className="dy-add">{ORDER.map((k) => <button key={k} disabled={!(o.year >= 2000 && o.year <= 2100)} onClick={() => onAdd(insidePage(k, { ...o, size }), size)}><Ico name={INSIDE[k].icon} size={18} />{say(INSIDE[k])}</button>)}</div></>
        : <p className="note">{tr('Diary පිටු දාන්න පුළුවන් A4 / A5 වගේ දිග අතට තියෙන design එකකටයි.')}</p>}
    </div>
  )
}
