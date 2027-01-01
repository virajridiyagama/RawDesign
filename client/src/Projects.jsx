// The teacher's own work: found, sorted into folders, renamed, copied and removed.
import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import { tr } from './i18n.js'
import { Ico } from './studio/shapes.jsx'

const TYPES = [['', tr('ඔක්කොම')], ['paper', tr('ප්‍රශ්න පත්‍ර')], ['design', tr('Designs')]]
const nameOf = (d) => d.title || (d.type === 'paper' ? tr('ප්‍රශ්න පත්‍රය') : 'Design')

export default function ProjectsPanel({ query = '', open, currentId, onRenamed, onNew, onError, createNext }) {
  const [docs, setDocs] = useState(null)
  const [find, setFind] = useState('')
  const [type, setType] = useState('')
  const [folder, setFolder] = useState('')
  const reload = useCallback(() => api('/docs').then((all) => setDocs(all.filter((d) => !d.template)), (e) => onError(e.message)), [onError])
  useEffect(() => { reload() }, [reload])
  const act = (fn) => fn().catch((e) => onError(e.message)).then(reload)

  const folders = [...new Set((docs || []).map((d) => d.folder).filter(Boolean))].sort()
  const inside = folders.includes(folder) ? folder : ''
  const q = (query || find).trim().toLowerCase()
  const shown = (docs || []).filter((d) => (!q || nameOf(d).toLowerCase().includes(q)) && (!type || (type === 'paper') === (d.type === 'paper')) && (!inside || d.folder === inside))
  const change = (d, body) => act(async () => { await api('/docs/' + d._id, { method: 'PATCH', body }); if (body.title !== undefined && d._id === currentId) onRenamed?.(body.title) })
  const rename = (d) => { const title = window.prompt(tr('අලුත් නම'), nameOf(d)); if (title?.trim()) change(d, { title: title.trim() }) }
  const move = (d, to) => {
    if (to !== '+') return change(d, { folder: to })
    const name = window.prompt(tr('Folder එකේ නම (උදා: 10 ශ්‍රේණිය)'))
    if (name?.trim()) change(d, { folder: name.trim() })
  }
  const copy = (d) => act(async () => { const full = await api('/docs/' + d._id); const made = await api('/docs', { method: 'POST', body: { type: full.type, title: `${nameOf(full)} (copy)`.slice(0, 160), data: full.data, thumb: full.thumb } }); if (d.folder) await api('/docs/' + made._id, { method: 'PATCH', body: { folder: d.folder } }) })
  const remove = (d) => window.confirm(tr('"{0}" සදහටම මකන්නද?', nameOf(d))) && act(() => api('/docs/' + d._id, { method: 'DELETE' }))

  return (
    <div className="my-work">
      {onNew && <button className="primary new-doc" onClick={onNew}>+ {tr('හිස් document')}</button>}
      {!query && <input type="search" aria-label={tr('මගේ වැඩ හොයන්න')} placeholder={tr('මගේ වැඩ හොයන්න')} value={find} onChange={(e) => setFind(e.target.value)} />}
      <div className="row wrap chips">{TYPES.map(([k, n]) => <button key={k} aria-pressed={type === k} onClick={() => setType(k)}>{n}</button>)}</div>
      {folders.length > 0 && <div className="row wrap chips"><button aria-pressed={!inside} onClick={() => setFolder('')}>{tr('හැම folder එකක්ම')}</button>{folders.map((f) => <button key={f} aria-pressed={inside === f} onClick={() => setFolder(f)}>📁 {f}</button>)}</div>}
      {!docs ? <p>Loading…</p> : !shown.length ? <p className="note">{docs.length ? tr('මෙතන කිසිවක් නැහැ.') : tr('තවම save කරපු වැඩක් නැහැ.')}</p> : (
        <ul className="work-list">{shown.map((d) => (
          <li key={d._id} className={d._id === currentId ? 'now' : ''}>
            <button className="work-open" onClick={() => d._id !== currentId && open(d._id)} title={nameOf(d)}>
              <span className="work-shot">{d.thumb ? <img src={d.thumb} alt="" /> : <Ico name={d.type === 'paper' ? 'pencil' : 'shapes'} size={30} />}</span>
              <b>{nameOf(d)}</b><small>{d._id === currentId ? tr('දැන් ඇරලා තියෙන්නේ') : new Date(d.updatedAt).toLocaleDateString('en-GB')}{d.folder ? ` · 📁 ${d.folder}` : ''}</small>
            </button>
            <div className="work-tools">
              <button onClick={() => rename(d)}>{tr('නම වෙනස් කරන්න')}</button>
              {createNext && d.type === 'paper' && <button className="next-paper" title={tr('මේ හැඩයෙන්ම ඊළඟ අංකයේ paper එක')} onClick={() => createNext(d._id)}>{tr('ඊළඟ paper එක')}</button>}
              <button onClick={() => copy(d)}>Copy</button>
              <select aria-label={tr('Folder එකකට දාන්න')} value={d.folder || ''} onChange={(e) => move(d, e.target.value)}><option value="">{tr('Folder නැහැ')}</option>{folders.map((f) => <option key={f} value={f}>📁 {f}</option>)}<option value="+">+ {tr('අලුත් folder එකක්')}</option></select>
              {d._id !== currentId && <button className="del" onClick={() => remove(d)}>{tr('මකන්න')}</button>}
            </div>
          </li>
        ))}</ul>
      )}
    </div>
  )
}
