import { tr } from './i18n.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api.js'
import PaperPages from './paper/PaperPages.jsx'
import { addFromBank, bankItems, newBlank, newPaper, normalizePaper } from '../../shared/paper.js'
import Bank, { saveToBank } from './Bank.jsx'
import AutoPaper from './paper/AutoPaper.jsx'
import AiPaper from './paper/AiPaper.jsx'
import { textFrom } from './pasteText.js'
import Tutorial from './Tutorial.jsx'
import { readPaper } from '../../shared/reader.js'
import { FRAMED, GRADES, GROUPS, STARTERS, SUBJECTS, fromStarter } from './paper/starters.js'
import AiImage from './AiImage.jsx'
import ProjectsPanel from './Projects.jsx'
import MyTemplates from './MyTemplates.jsx'
import QuickIcon from './QuickIcon.jsx'
import { LibraryGrid, UploadButton } from './Library.jsx'
import { PRESETS } from './studio/model.js'
import { TemplateDialog, TemplateThumb, findTemplates } from './studio/DesignThumb.jsx'
import { TOPICS } from './studio/gallery.js'
import Subscription from './Plans.jsx'
import { useSite } from './site.jsx'
import { Ico } from './studio/shapes.jsx'

export const KINDS = { paper: tr('ප්‍රශ්න පත්‍රය'), cover: tr('Cover පිටුව'), post: 'Post design', design: 'Design' }

// Everything that can be started, in one row that scrolls sideways.
function QuickStart({ go, createBlank, createDocument }) {
  const [custom, setCustom] = useState(null)
  const [more, setMore] = useState({ left: false, right: false })
  const row = useRef(null)
  const ok = custom && [custom.w, custom.h].every((n) => n >= 200 && n <= 3000)
  const measure = () => { const e = row.current; if (e) setMore({ left: e.scrollLeft > 4, right: e.scrollLeft + e.clientWidth < e.scrollWidth - 4 }) }
  useEffect(() => {
    const ro = new ResizeObserver(measure)
    ro.observe(row.current)
    return () => ro.disconnect()
  }, [])
  const slide = (way) => row.current.scrollBy({ left: way * row.current.clientWidth * 0.7, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  const size = (icon, name, w, h) => [icon, name, () => createBlank(w, h), `${w} × ${h}`]
  const items = [
    ['blank', tr('හිස් document'), createDocument, 'A4'],
    ['paper', tr('ප්‍රශ්න පත්‍රය'), () => go('papers'), 'Word / PDF'],
    ['diary', 'Diary / Planner', () => go('diary'), 'A5 / B5 / A4'],
    ...Object.entries(PRESETS).map(([k, p]) => size(k, p.name, p.w, p.h)),
    ['ai', tr('AI පින්තූර'), () => go('ai')], ['uploads', tr('මගේ uploads'), () => go('uploads')], ['convert', 'Word ↔ PDF', () => go('convert')],
  ]
  const button = ([icon, name, act, title]) => <button key={icon} title={title} onClick={act}><QuickIcon name={icon} /><span>{name}</span></button>
  return (
    <>
      <div className="quick">
        <div className="quick-fixed">{button(['templates', 'Templates', () => go('templates')])}</div>
        <div className="quick-scroll">
          {more.left && <button className="slide-by before" aria-label={tr('කලින් ඒවා')} onClick={() => slide(-1)}>‹</button>}
          <div className="quick-row" ref={row} onScroll={measure}>
            {items.map(button)}
            <button aria-expanded={Boolean(custom)} title="px 200 – 3000" onClick={() => setCustom(custom ? null : { w: 1200, h: 1200 })}><QuickIcon name="custom" /><span>{tr('වෙන size එකක්')}</span></button>
          </div>
          {more.right && <button className="slide-by after" aria-label={tr('තව ඒවා')} onClick={() => slide(1)}>›</button>}
        </div>
      </div>
      {custom && <form className="row custom" onSubmit={(e) => { e.preventDefault(); if (ok) createBlank(custom.w, custom.h) }}>
        <label>{tr('පළල')}<input type="number" min="200" max="3000" value={custom.w} onChange={(e) => setCustom({ ...custom, w: Number(e.target.value) })} /></label>
        <label>{tr('උස')}<input type="number" min="200" max="3000" value={custom.h} onChange={(e) => setCustom({ ...custom, h: Number(e.target.value) })} /></label>
        <button className="primary" disabled={!ok}>{tr('හදන්න')}</button>
      </form>}
    </>
  )
}

// Real first pages, drawn small. Choosing a subject swaps the examples for empty questions.
// A/L science papers come with Pro.
const PREMIUM = ['alchem', 'cm']

function Starters({ createPaper, lang, user, go }) {
  const [group, setGroup] = useState(() => sessionStorage.getItem('papers') || 't')
  const [grade, setGrade] = useState('')
  const [subject, setSubject] = useState('')
  const [medium, setMedium] = useState(lang)
  const chosen = { grade, subject: SUBJECTS[group][subject === '' ? -1 : Number(subject)] }
  const list = useMemo(() => STARTERS.filter((s) => s.group === group).map((s) => ({ ...s, data: fromStarter(s, medium, { grade, subject: SUBJECTS[group][subject === '' ? -1 : Number(subject)] }) })), [group, grade, subject, medium])
  const show = (g) => { setGroup(g); setGrade(''); setSubject(''); sessionStorage.setItem('papers', g) }
  return (
    <>
      <div className="row wrap filters groups">{Object.entries(GROUPS).map(([k, n]) => <button key={k} aria-pressed={group === k} onClick={() => show(k)}>{tr(n)}{['c', 'g'].includes(k) && <span className="new-tag">{tr('අලුත්')}</span>}</button>)}</div>
      {FRAMED.includes(group) && <p className="note">{tr('A/L II පත්‍රයේ විලාසයෙන්. වෙන විෂයකටත් ගන්න පුළුවන්: පහළින් විෂය තෝරන්න.')}</p>}
      {group === 't' && <p className="note">{tr('පාසල් වාර විභාග වල විලාසයෙන්. Template එකක් ඔබන්න, ආයතනයේ නම දාන්න, ප්‍රශ්න paste කරන්න.')}</p>}
      <div className="row wrap choose">
        <label>{tr('Medium එක')}<select value={medium} onChange={(e) => setMedium(e.target.value)}><option value="si">සිංහල</option><option value="en">English</option></select></label>
        {GRADES[group].length > 0 && <label>{tr('ශ්‍රේණිය')}<select value={grade} onChange={(e) => setGrade(e.target.value)}><option value="">{tr('Template එකේ විදිහට')}</option>{GRADES[group].map((g) => <option key={g} value={g}>{g}</option>)}</select></label>}
        <label>{tr('විෂය')}<select value={subject} onChange={(e) => setSubject(e.target.value)}><option value="">{tr('උදාහරණ ප්‍රශ්න සමඟ')}</option>{SUBJECTS[group].map(([si, en], i) => <option key={en} value={i}>{lang === 'en' ? en : si}</option>)}</select></label>
      </div>
      <div className="starters">{list.map((s) => <button key={s.key} onClick={() => (PREMIUM.includes(s.key) && !user.pro ? go('pro') : createPaper(fromStarter(s, medium, chosen)))}><span className="mini-page" aria-hidden="true"><span><PaperPages data={s.data} scheme={s.scheme} first /></span></span><b>{tr(s.name)}{PREMIUM.includes(s.key) && <span className="pro-tag">Pro</span>}</b><small>{tr(s.note)}</small></button>)}</div>
      <p className="note">{tr('ප්‍රශ්න ගණන, කාලය සහ උපදෙස් ඔබේ විෂයේ අලුත්ම විභාග ව්‍යුහයත් එක්ක බලලා වෙනස් කරගන්න.')}</p>
    </>
  )
}

function Projects({ docs, query, open, reload, onError, createNext }) {
  const q = query.trim().toLowerCase()
  const shown = docs?.filter((d) => !q || (d.title || KINDS[d.type]).toLowerCase().includes(q))
  const act = (fn) => fn().catch((e) => onError(e.message)).then(reload)
  const copy = (d) => act(async () => { const full = await api('/docs/' + d._id); await api('/docs', { method: 'POST', body: { type: full.type, title: `${full.title || KINDS[full.type]} (copy)`, data: full.data, thumb: full.thumb } }) })
  const remove = (d) => window.confirm(tr('"{0}" සදහටම මකන්නද?', d.title || KINDS[d.type])) && act(() => api('/docs/' + d._id, { method: 'DELETE' }))
  if (!shown) return <p>Loading…</p>
  if (!shown.length) return <p className="note">{q ? tr('මේ නමින් වැඩක් හමු වුණේ නැහැ.') : tr('තවම කිසිවක් නැහැ. උඩින් size එකක් හෝ පහළින් template එකක් තෝරලා පටන් ගන්න.')}</p>
  return (
    <div className="projects">{shown.map((d) => (
      <article key={d._id}>
        <button className="open" onClick={() => open(d._id)}><span>{d.thumb ? <img src={d.thumb} alt="" /> : <Ico name={d.type === 'paper' ? 'pencil' : 'shapes'} size={42} />}</span><b>{d.title || KINDS[d.type]}</b><small>{KINDS[d.type]} · {new Date(d.updatedAt).toLocaleDateString('en-GB')}</small></button>
        <div className="row">{d.type === 'paper' && <button className="next-paper" title={tr('මේ හැඩයෙන්ම ඊළඟ අංකයේ paper එක')} onClick={() => createNext(d._id)}>{tr('ඊළඟ paper එක')}</button>}<button onClick={() => copy(d)}>Copy</button><button onClick={() => remove(d)}>{tr('මකන්න')}</button></div>
      </article>
    ))}</div>
  )
}

// A wall of templates in columns, filled from left to right so that the best ones are on the first screen.
function Wall({ items, onPick, first }) {
  const ref = useRef(null)
  const [cols, setCols] = useState(0)
  useEffect(() => {
    const fit = () => ref.current && setCols(Math.min(5, Math.max(2, Math.floor((ref.current.clientWidth + 16) / 206))))
    const seen = new ResizeObserver(fit)
    seen.observe(ref.current)
    fit()
    return () => seen.disconnect()
  }, [])
  const walls = Array.from({ length: cols }, () => ({ high: 0, items: [] }))
  if (cols) {
    if (first) walls[0].high = 1.05
    for (const t of items) { const to = walls.reduce((a, b) => (b.high < a.high - 0.01 ? b : a)); to.items.push(t); to.high += PRESETS[t.preset].h / PRESETS[t.preset].w + 0.28 }
  }
  return <div className="masonry" ref={ref}>{walls.map((w, i) => <div key={i}>{!i && first}{w.items.map((t) => <button key={t.id} onClick={() => onPick(t)}><TemplateThumb item={t} /><span>{t.name}<small>{PRESETS[t.preset].name}</small></span></button>)}</div>)}</div>
}

export default function Dashboard({ view, want, wanted, lang, go, user, refreshUser, createWith, open, createPaper, createNext, createTemplate, fromTemplate, createBlank, createFrom, onError }) {
  const [docs, setDocs] = useState(null)
  const [query, setQuery] = useState('')
  const [preset, setPreset] = useState('')
  const [topic, setTopic] = useState('')
  const [look, setLook] = useState(null)
  const [aiPaper, setAiPaper] = useState(() => (['paste', 'file', 'new'].includes(want) ? { first: want } : null)) // { first, given }
  const [auto, setAuto] = useState(want === 'auto')
  useEffect(() => { if (want) wanted() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const [film, setFilm] = useState(false)
  // Ctrl+V anywhere on these pages starts a paper from what was copied.
  const listening = (view === 'home' || view === 'papers') && !aiPaper && !auto
  useEffect(() => {
    if (!listening) return undefined
    const paste = (e) => { if (e.target.matches?.('input, textarea')) return; const given = textFrom(e.clipboardData); if (readPaper(given).sections.length) { e.preventDefault(); setAiPaper({ first: 'paste', given }) } }
    window.addEventListener('paste', paste)
    return () => window.removeEventListener('paste', paste)
  }, [listening])
  const { uploadDays } = useSite()
  const reload = useCallback(() => api('/docs').then((all) => setDocs(all.filter((d) => !d.template)), (e) => onError(e.message)), [onError])
  useEffect(() => { reload() }, [reload])
  const short = view === 'home' && !query
  const all = short ? findTemplates('', '', '') : findTemplates(query, preset, topic)
  const found = short ? all.slice(0, 10) : all
  const lists = ['home', 'projects', 'templates'].includes(view)
  const makeFrom = Object.entries(PRESETS).slice(0, 4).map(([, p]) => [p.name, (m) => createWith(p.w, p.h, m.url)])
  if (view === 'pro') return <><h1>Subscription</h1><Subscription user={user} /></>
  return (
    <>
      <section className={'welcome' + (view === 'home' ? '' : ' small')}>
        <h1>{view === 'templates' ? tr('Template එකක් තෝරන්න') : view === 'projects' ? tr('මගේ වැඩ') : view === 'papers' ? tr('මොන වගේ paper එකක්ද?') : view === 'bank' ? tr('ප්‍රශ්න බැංකුව') : view === 'mytemplates' ? tr('මගේ paper templates') : view === 'uploads' ? tr('මගේ uploads') : view === 'ai' ? tr('AI වලින් පින්තූර හදමු') : tr('{0}, අද මොනවද හදන්නේ?', user.name)}</h1>
        {lists && <label className="search"><Ico name="search" /><input type="search" aria-label={tr('හොයන්න')} placeholder={tr('Templates සහ මගේ වැඩ හොයන්න')} value={query} onChange={(e) => setQuery(e.target.value)} /></label>}
      </section>
      {(view === 'papers' || view === 'home') && !query && <><div className="make-ways">
        <button onClick={() => setAuto(true)}><Ico name="layers" size={26} /><span><b>{tr('ඉබේ හැදෙන paper')}</b><small>{tr('ශ්‍රේණිය, පාඩම, ප්‍රශ්න ගණන දුන්නම බැංකුවෙන් හැදෙනවා')}</small></span></button>
        <button onClick={() => setAiPaper({ first: 'file' })}><Ico name="upload" size={26} /><span><b>{tr('Word / PDF upload')}</b><small>{tr('පරණ paper එකේ ප්‍රශ්න වෙන් වෙලා එනවා')}</small></span></button>
      </div><div className="ai-card"><Ico name="spark" size={28} /><p className="grow"><b>{tr('ප්‍රශ්න paste කරන්න, paper එක හැදෙනවා')}</b><span>{tr('ChatGPT, Gemini, Word වලින් copy කරපු text එක දාන්න. Paper එකයි marking scheme එකයි තත්පර කිහිපයකින්.')}</span></p><span className="row wrap"><button className="gold" onClick={() => setAiPaper({ first: 'paste' })}>{tr('Text එක paste කරන්න')}</button><button onClick={() => setAiPaper({ first: 'new' })}>{tr('AI එකෙන් ප්‍රශ්න ගන්න')}</button><button onClick={() => setFilm(true)}>▶ {tr('හදන හැටි බලන්න')}</button><button onClick={() => go('guide')}>{tr('පියවරෙන් පියවර guide එක')}</button></span></div></>}
      {film && <Tutorial close={() => setFilm(false)} />}
      {aiPaper && <AiPaper lang={lang} {...aiPaper} start={user.mine} close={() => setAiPaper(null)} doneLabel={tr('Paper එක හදන්න')} onDone={(got, medium) => { setAiPaper(null); const p = newPaper({ lang: medium }); const made = { ...p, header: { ...p.header, ...got.header }, assets: { ...p.assets, ...got.assets }, sections: got.sections }; createPaper(made, true, true); if (got.keep) saveToBank(bankItems(normalizePaper(made))).catch((e) => window.alert(tr('බැංකුවට දාන්න බැරි වුණා:') + ' ' + e.message)) }} />}
      {auto && <AutoPaper start={user.mine} close={() => setAuto(false)} onFill={() => { setAuto(false); setAiPaper({ first: 'file' }) }} onDone={(items, about) => { setAuto(false); const p = newPaper({ lang }); createPaper(addFromBank({ ...p, header: { ...p.header, ...Object.fromEntries(Object.entries(about).filter(([, v]) => v)) }, sections: [] }, items).paper, true, true) }} />}
      {(view === 'papers' || view === 'mytemplates') && <>{view === 'papers' && <h2>{tr('මගේ paper templates')}</h2>}<MyTemplates user={user} use={fromTemplate} open={open} create={createTemplate} onError={onError} /></>}
      {view === 'papers' && <h2>{tr('සූදානම් templates')}</h2>}
      {view === 'papers' && <Starters createPaper={createPaper} lang={lang} user={user} go={go} />}
      {view === 'bank' && <div className="card"><Bank onError={onError} useLabel={tr('අලුත් paper එකක් හදන්න')} onUse={(items, first) => { const p = newPaper({ lang }); createPaper(addFromBank({ ...p, header: { ...p.header, subject: first?.subject || '', grade: first?.grade || '' }, sections: [] }, items).paper, true, true) }} /></div>}
      {view === 'uploads' && <div className="card uploads-page">{uploadDays > 0 && <p className="announce warn">{tr('මෙතන පින්තූර දවස් {0}කට පස්සේ ඉබේම මැකෙනවා. Save කරපු papers වල පින්තූර මැකෙන්නේ නැහැ. ඕන ඒවායේ copy එකක් තියාගන්න.', uploadDays)}</p>}<UploadButton onError={onError}>{tr('පින්තූර upload කරන්න')}</UploadButton><p className="note">{tr('මෙතන දාන පින්තූර ඔබට විතරයි පේන්නේ. හැම design එකකදීම සහ paper එකකදීම use කරන්න පුළුවන්.')}</p><LibraryGrid onError={onError} /></div>}
      {view === 'ai' && <div className="card ai-page"><AiImage user={user} refreshUser={refreshUser} actions={makeFrom} /></div>}
      {view === 'home' && <QuickStart go={go} createBlank={createBlank} createDocument={() => createPaper(newBlank(lang))} />}
      {view === 'home' && user.trial > 0 && <p className="quota">{tr('Pro trial එක ඉවර වෙන්න තව දවස් {0}යි.', user.trial)} <button onClick={() => go('pro')}>{tr('මිල බලන්න')}</button></p>}
      {view === 'home' && !user.pro && <p className="quota">{tr('මේ මාසයේ නොමිලේ downloads:')} {user.used} / {user.freeLimit}</p>}
      {view === 'projects' && <section className="work-page"><ProjectsPanel query={query} createNext={createNext} open={open} onError={onError} /></section>}
      {lists && view !== 'templates' && view !== 'projects' && <section><h2>{view === 'home' ? tr('අන්තිමට කරපු වැඩ') : ''}</h2><Projects docs={view === 'home' && !query ? docs?.slice(0, 5) : docs} query={query} open={open} reload={reload} onError={onError} createNext={createNext} /></section>}
      {lists && view !== 'projects' && <section>
        <div className="row"><h2 className="grow">{short ? 'Templates' : tr('Templates {0}ක්', all.length)}</h2>{short && <button onClick={() => go('templates')}>{tr('ඔක්කොම බලන්න')}</button>}</div>
        {!short && <div className="row wrap tpl-pick">
          <select aria-label={tr('වර්ගය')} className={preset ? 'on' : ''} value={preset} onChange={(e) => setPreset(e.target.value)}><option value="">{tr('හැම වර්ගයක්ම')}</option>{Object.entries(PRESETS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</select>
          <select aria-label={tr('මාතෘකාව')} className={topic ? 'on' : ''} value={topic} onChange={(e) => setTopic(e.target.value)}><option value="">{tr('හැම මාතෘකාවක්ම')}</option>{Object.entries(TOPICS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
          {(preset || topic) && <button onClick={() => { setPreset(''); setTopic('') }}>✕ {tr('ඔක්කොම')}</button>}
        </div>}
        {!found.length && <p className="note">{tr('ගැළපෙන template එකක් නැහැ. වෙන වචනයක් බලන්න.')}</p>}
        <Wall items={found} onPick={setLook} first={!short && !query && <button className="tpl-blank" onClick={() => createBlank(PRESETS[preset || 'post'].w, PRESETS[preset || 'post'].h)}><i>+</i>{tr('හිස් පිටුවකින් පටන් ගන්න')}<small>{PRESETS[preset || 'post'].name}</small></button>} />
      </section>}
      {look && <TemplateDialog item={look} close={() => setLook(null)} onUse={(t) => { setLook(null); createFrom(t) }} />}
    </>
  )
}
