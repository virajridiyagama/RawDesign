import { tr } from './i18n.js'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from './api.js'
import { SECTION_TYPES, parseQuestions } from '../../shared/paper.js'
import { Rich } from './paper/PaperPages.jsx'
import SInput from './SInput.jsx'
import { Ico } from './studio/shapes.jsx'

const LEVELS = { easy: tr('ලේසි'), medium: tr('මධ්‍යම'), hard: tr('අමාරු') }
const NONE = { q: '', type: '', subject: '', grade: '', topic: '', level: '' }
const day = (d) => new Date(d).toLocaleDateString('en-GB')
const unique = (list, k) => [...new Set(list.map((x) => x[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'si', { numeric: true }))

// Saves questions and says what happened, for anywhere that adds to the bank.
export async function saveToBank(list) {
  if (!list.length) throw new Error(tr('Save කරන්න ලියපු ප්‍රශ්නයක් නැහැ.'))
  const r = await api('/questions', { method: 'POST', body: { list } })
  return [r.added ? tr('ප්‍රශ්න {0}ක් බැංකුවට දැම්මා.', r.added) : '', r.skipped ? tr('{0}ක් දැනටමත් බැංකුවේ තියෙනවා.', r.skipped) : '', r.full ? tr('බැංකුව පිරිලා, ඉතුරු ටික දාන්න බැරි වුණා.') : ''].filter(Boolean).join(' ')
}

function Tags({ value, onChange, known }) {
  return (
    <div className="bank-tags">
      {[['subject', tr('විෂය')], ['grade', tr('ශ්‍රේණිය')], ['topic', tr('පාඩම / මාතෘකාව')]].map(([k, label]) => <label key={k}>{label}<SInput value={value[k]} onChange={(v) => onChange({ ...value, [k]: v })} list={'bank-' + k} maxLength={120} /><datalist id={'bank-' + k}>{unique(known, k).map((x) => <option key={x} value={x} />)}</datalist></label>)}
      <label>{tr('අමාරුකම')}<select value={value.level} onChange={(e) => onChange({ ...value, level: e.target.value })}><option value="">–</option>{Object.entries(LEVELS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
    </div>
  )
}

function Paste({ known, close, onSaved }) {
  const [text, setText] = useState('')
  const [tags, setTags] = useState({ subject: '', grade: '', topic: '', level: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const found = useMemo(() => parseQuestions(text), [text])
  const save = async (e) => {
    e.preventDefault(); setBusy(true)
    try { onSaved(await saveToBank(found.map((q) => (q.options.length ? { ...tags, type: 'mcq', data: q } : { ...tags, type: 'short', data: { id: q.id, text: q.text, lines: 2 } })))) } catch (x) { setError(x.message); setBusy(false) }
  }
  return (
    <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && close()}><form className="dialog big" role="dialog" aria-modal="true" aria-label={tr('ප්‍රශ්න එකතු කරන්න')} onSubmit={save}>
      <button type="button" className="shut" onClick={close} aria-label={tr('වහන්න')}>✕</button>
      <h2>{tr('ප්‍රශ්න එකතු කරන්න')}</h2>
      <p className="note">{tr('Word වලින් copy කරලා මෙතන paste කරන්න. පිළිතුර ලියලා තිබුණොත් ඒකත් එකතු වෙනවා.')}</p>
      <pre>{tr('1. ප්‍රශ්නය\n(1) පිළිතුර  (2) පිළිතුර  (3) පිළිතුර\nපිළිතුර: 2')}</pre>
      <textarea rows="8" autoFocus aria-label={tr('ප්‍රශ්න')} value={text} onChange={(e) => setText(e.target.value)} />
      <Tags value={tags} onChange={setTags} known={known} />
      {error && <p className="error" role="alert">{error}</p>}
      <button className="gold" disabled={!found.length || busy}>{tr('ප්‍රශ්න {0}ක් බැංකුවට දාන්න', found.length)}</button>
    </form></div>
  )
}

// The teacher's own questions. onUse gets the chosen ones, ready to go into a paper.
export default function Bank({ onUse, useLabel, onError, start, small, children }) {
  const [bank, setBank] = useState(null)
  const [by, setBy] = useState({ ...NONE, ...start })
  const [picked, setPicked] = useState([])
  const [editing, setEditing] = useState(null)
  const [paste, setPaste] = useState(false)
  const [many, setMany] = useState(10)
  const [said, setSaid] = useState('')
  const [busy, setBusy] = useState(false)
  const reload = useCallback(() => api('/questions').then(setBank, (e) => { setBank({ list: [], limit: 0 }); onError(e.message) }), [onError])
  useEffect(() => { reload() }, [reload])
  const list = bank?.list || []
  const words = by.q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const shown = list.filter((x) => ['type', 'subject', 'grade', 'topic', 'level'].every((k) => !by[k] || x[k] === by[k]) && words.every((w) => [x.text, x.topic, x.subject].join(' ').toLowerCase().includes(w)))
  const page = shown.slice(0, 200)
  const filtering = Object.values(by).some(Boolean)
  const toggle = (id) => setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))
  const run = async (fn) => { setBusy(true); try { await fn() } catch (e) { onError(e.message) } setBusy(false) }

  // Those used least come first, so the same questions are not given again and again.
  const choose = () => setPicked(shown.map((x) => [x.used || 0, Math.random(), x._id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, Math.min(100, many)).map((x) => x[2]))
  const use = () => run(async () => {
    const got = []
    for (let i = 0; i < picked.length; i += 100) got.push(...await api('/questions/pick', { method: 'POST', body: { ids: picked.slice(i, i + 100) } }))
    setPicked([])
    onUse(got, list.find((x) => x._id === picked[0]))
    if (small) reload()
  })
  const remove = () => window.confirm(tr('තෝරපු ප්‍රශ්න {0} බැංකුවෙන් සදහටම මකන්නද? Papers වල තියෙන ඒවා මැකෙන්නේ නැහැ.', picked.length)) && run(async () => { for (const id of picked) await api('/questions/' + id, { method: 'DELETE' }); setPicked([]); await reload() })
  const saveTags = (e) => { e.preventDefault(); run(async () => { await api('/questions/' + editing._id, { method: 'PATCH', body: editing }); setEditing(null); await reload() }) }
  const filter = (k, label, options) => options.length > 0 && <label>{label}<select value={by[k]} onChange={(e) => setBy({ ...by, [k]: e.target.value })}><option value="">{tr('ඔක්කොම')}</option>{(by[k] && !options.some(([v]) => v === by[k]) ? [[by[k], by[k]], ...options] : options).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
  const same = (k) => unique(list, k).map((x) => [x, x])

  if (!bank) return <p>Loading…</p>
  return (
    <div className={'bank' + (small ? ' small' : '')}>
      <div className="row wrap">{children}<button onClick={() => setPaste(true)}>{tr('+ ප්‍රශ්න එකතු කරන්න')}</button><span className="note grow">{tr('ප්‍රශ්න {0} / {1}', list.length, bank.limit)}</span></div>
      {said && <p className="bank-said" role="status">{said}</p>}
      {!list.length ? <div className="bank-empty"><Ico name="layers" size={34} /><p><b>{tr('තාම ප්‍රශ්න නැහැ.')}</b></p><p>{tr('Paper එකක් හදද්දි "බැංකුව" tab එකෙන් ඒකේ ප්‍රශ්න ඔක්කොම මෙතනට දාන්න පුළුවන්. ඊළඟ paper එකට ඒවා තෝරලා ගන්න විතරයි.')}</p></div> : <>
        <div className="bank-filters">
          <label className="wide">{tr('හොයන්න')}<SInput type="search" value={by.q} onChange={(q) => setBy({ ...by, q })} /></label>
          {filter('subject', tr('විෂය'), same('subject'))}{filter('grade', tr('ශ්‍රේණිය'), same('grade'))}{filter('topic', tr('පාඩම'), same('topic'))}
          {filter('type', tr('වර්ගය'), unique(list, 'type').map((k) => [k, tr(SECTION_TYPES[k]?.label || k)]))}{filter('level', tr('අමාරුකම'), Object.entries(LEVELS).filter(([k]) => list.some((x) => x.level === k)))}
        </div>
        <div className="bank-bar">
          <span>{tr('ගැළපෙන ප්‍රශ්න {0}', shown.length)}</span>
          {filtering && <button onClick={() => setBy(NONE)}>{tr('ඔක්කොම පෙන්වන්න')}</button>}
          <span className="grow" />
          <label className="mini">{tr('ඉබේම තෝරන්න')}<input type="number" min="1" max="100" value={many} onChange={(e) => setMany(Math.max(1, Math.min(100, Math.floor(Number(e.target.value)) || 1)))} /></label><button disabled={!shown.length} onClick={choose} title={tr('අඩුවෙන්ම පාවිච්චි කරපු ඒවා මුලින්')}>{tr('තෝරන්න')}</button>
        </div>
        <ul className="bank-list">{page.map((x) => (
          <li key={x._id} className={picked.includes(x._id) ? 'on' : ''}>
            <label><input type="checkbox" checked={picked.includes(x._id)} onChange={() => toggle(x._id)} /><span className="grow"><span className="bank-text">{x.text ? <Rich>{x.text}</Rich> : <em>{tr('පින්තූරයක් විතරයි')}</em>}</span>
              <small>{[tr(SECTION_TYPES[x.type]?.label || x.type) + (x.whole ? ' · ' + tr('මුළු කොටස') : ''), x.subject, x.grade, x.topic, LEVELS[x.level], x.marks && tr('ලකුණු') + ' ' + x.marks, x.picture && tr('පින්තූර තියෙනවා'), x.answered ? '✓ ' + tr('පිළිතුර') : '', x.used ? tr('{0} වතාවක් ගත්තා, අන්තිමට {1}', x.used, day(x.usedAt)) : ''].filter(Boolean).join(' · ')}</small></span></label>
            <button aria-label={tr('විස්තර වෙනස් කරන්න')} title={tr('විස්තර වෙනස් කරන්න')} onClick={() => setEditing(editing?._id === x._id ? null : { _id: x._id, subject: x.subject, grade: x.grade, topic: x.topic, level: x.level })}><Ico name="pencil" size={16} /></button>
            {editing?._id === x._id && <form onSubmit={saveTags}><Tags value={editing} onChange={setEditing} known={list} /><button className="primary" disabled={busy}>{tr('Save කරන්න')}</button></form>}
          </li>))}</ul>
        {shown.length > page.length && <p className="note">{tr('මුල් 200 විතරයි පෙන්නන්නේ. හොයන්න වචනයක් දාන්න.')}</p>}
      </>}
      {picked.length > 0 && <div className="bank-picked"><b className="grow">{tr('ප්‍රශ්න {0}ක් තෝරලා', picked.length)}</b><button onClick={() => setPicked([])}>{tr('අයින් කරන්න')}</button><button disabled={busy} onClick={remove}>{tr('මකන්න')}</button><button className="gold" disabled={busy} onClick={use}>{useLabel}</button></div>}
      {paste && <Paste known={list} close={() => setPaste(false)} onSaved={(message) => { setPaste(false); setSaid(message); reload() }} />}
    </div>
  )
}
