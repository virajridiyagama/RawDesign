// Grade, lesson and how many: the paper is put together from the teacher's own bank.
import { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'
import { tr } from '../i18n.js'
import { ORDER, available, choose } from '../../../shared/auto.js'
import { SECTION_TYPES } from '../../../shared/paper.js'

const LEVELS = [['', tr('ඔක්කොම')], ['easy', tr('ලේසි')], ['medium', tr('මධ්‍යම')], ['hard', tr('අමාරු')]]
const values = (list, k) => [...new Set(list.map((x) => x[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'si', { numeric: true }))

export default function AutoPaper({ start, close, onDone, onFill }) {
  const [list, setList] = useState(null)
  const [f, setF] = useState({ subject: '', grade: '', topics: [], level: '', answered: false })
  const [counts, setCounts] = useState({ mcq: 10, structured: 2 })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let on = true
    api('/questions').then((r) => {
      if (!on) return
      setList(r.list)
      // Starts with what this teacher usually teaches, when the bank has it.
      const has = (k) => r.list.some((x) => x[k] === start?.[k])
      const first = { subject: has('subject') ? start.subject : '', grade: has('grade') ? start.grade : '' }
      setF((now) => ({ ...now, ...(r.list.some((x) => (!first.subject || x.subject === first.subject) && (!first.grade || x.grade === first.grade)) ? first : {}) }))
    }, (e) => on && setError(e.message))
    return () => { on = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const have = useMemo(() => available(list || [], f), [list, f])
  const bySubject = (list || []).filter((x) => !f.subject || x.subject === f.subject)
  const topics = values(bySubject.filter((x) => !f.grade || x.grade === f.grade), 'topic')
  const kinds = [...ORDER, ...Object.keys(have)].filter((k, i, all) => have[k] && all.indexOf(k) === i)
  const wanted = Object.fromEntries(kinds.map((k) => [k, Math.min(counts[k] || 0, have[k])]))
  const total = Object.values(wanted).reduce((a, b) => a + b, 0)
  const set = (k, v) => setF((now) => ({ ...now, [k]: v, ...(k !== 'topics' && k !== 'level' && k !== 'answered' && { topics: [] }) }))
  const make = async (e) => {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const { ids } = choose(list, f, wanted); const items = []
      for (let i = 0; i < ids.length; i += 100) items.push(...await api('/questions/pick', { method: 'POST', body: { ids: ids.slice(i, i + 100) } }))
      const one = list.find((x) => x._id === ids[0])
      onDone(items, { subject: f.subject || one.subject, grade: f.grade || one.grade, topic: f.topics.join(', ') })
    } catch (x) { setError(x.message); setBusy(false) }
  }
  const choice = (k, label, options) => <label>{label}<select value={f[k]} onChange={(e) => set(k, e.target.value)}><option value="">{tr('ඔක්කොම')}</option>{options.map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
  return (
    <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && close()}><form className="dialog big auto-paper" role="dialog" aria-modal="true" aria-label={tr('ඉබේ හැදෙන paper')} onSubmit={make}>
      <button type="button" className="shut" onClick={close} aria-label={tr('වහන්න')}>✕</button>
      <h2>{tr('ඉබේ හැදෙන paper')}</h2>
      <p className="note">{tr('ඔබේ ප්‍රශ්න බැංකුවෙන් තෝරලා paper එක හදනවා. කලින් නොගත්ත ප්‍රශ්න මුලින් ගන්නවා, පාඩම් වලින් සමානව ගන්නවා.')}</p>
      {!list && !error && <p>Loading…</p>}
      {list && !list.length && <div className="auto-empty"><p><b>{tr('තාම ප්‍රශ්න නැහැ.')}</b> {tr('පරණ paper එකක් upload කරලා බැංකුව පුරවගන්න. ඊට පස්සේ මෙතනින් ඕන තරම් papers ගන්න පුළුවන්.')}</p><button type="button" className="gold" onClick={onFill}>{tr('පරණ paper එකක් දාන්න')}</button></div>}
      {list?.length > 0 && <>
        <div className="bank-tags">
          {choice('subject', tr('විෂය'), values(list, 'subject'))}{choice('grade', tr('ශ්‍රේණිය'), values(bySubject, 'grade'))}
          <label>{tr('අමාරුකම')}<select value={f.level} onChange={(e) => set('level', e.target.value)}>{LEVELS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
        </div>
        {topics.length > 0 && <><h3>{tr('පාඩම්')}</h3><div className="row wrap chips"><button type="button" aria-pressed={!f.topics.length} onClick={() => set('topics', [])}>{tr('ඔක්කොම')}</button>{topics.map((t) => <button type="button" key={t} aria-pressed={f.topics.includes(t)} onClick={() => set('topics', f.topics.includes(t) ? f.topics.filter((x) => x !== t) : [...f.topics, t])}>{t}</button>)}</div></>}
        <h3>{tr('ප්‍රශ්න ගණන')}</h3>
        {kinds.length ? <div className="ai-counts">{kinds.map((k) => <label key={k}>{tr(SECTION_TYPES[k].label)}<input type="number" min="0" max={have[k]} value={wanted[k]} onChange={(e) => setCounts({ ...counts, [k]: Math.max(0, Math.min(have[k], Math.floor(Number(e.target.value)) || 0)) })} /><small>{tr('{0}ක් තියෙනවා', have[k])}</small></label>)}</div> : <p className="note">{tr('මේ විස්තරවලට ගැළපෙන ප්‍රශ්න බැංකුවේ නැහැ.')}</p>}
        <label className="check"><input type="checkbox" checked={f.answered} onChange={(e) => set('answered', e.target.checked)} /> {tr('පිළිතුරු තියෙන ප්‍රශ්න විතරක්')}</label>
      </>}
      {error && <p className="error" role="alert">{error}</p>}
      {list?.length > 0 && <div className="pv-foot"><button className="gold" disabled={!total || busy}>{tr('Paper එක හදන්න')}{total > 0 && ' (' + tr('ප්‍රශ්න {0}', total) + ')'}</button></div>}
    </form></div>
  )
}
