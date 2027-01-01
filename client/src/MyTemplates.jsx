// Layouts the teacher made, each one a click away from a new paper.
import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import { tr } from './i18n.js'
import PaperPages from './paper/PaperPages.jsx'

const nameOf = (t) => t.title || tr('මගේ template එක')

function Card({ item, use, edit, rename, remove, free, onError }) {
  const [data, setData] = useState(null)
  useEffect(() => { let on = true; api('/docs/' + item._id).then((d) => on && setData(d.data), (e) => on && onError(e.message)); return () => { on = false } }, [item._id, onError])
  return (
    <article className="tpl">
      <button className="tpl-use" disabled={!data} onClick={() => use(data)}><span className="mini-page" aria-hidden="true">{data && <span><PaperPages data={data} first free={free} /></span>}</span><b>{nameOf(item)}</b><small>{tr('ඔබලා paper එකක් හදන්න')}</small></button>
      <div className="row wrap"><button onClick={edit}>{tr('වෙනස් කරන්න')}</button><button onClick={rename}>{tr('නම')}</button><button onClick={remove}>{tr('මකන්න')}</button></div>
    </article>
  )
}

export default function MyTemplates({ user, use, open, create, onError }) {
  const [list, setList] = useState(null)
  const reload = useCallback(() => api('/docs').then((all) => setList(all.filter((d) => d.template)), (e) => onError(e.message)), [onError])
  useEffect(() => { reload() }, [reload])
  const act = (fn) => fn().catch((e) => onError(e.message)).then(reload)
  const rename = (t) => { const title = window.prompt(tr('අලුත් නම'), nameOf(t)); if (title?.trim()) act(() => api('/docs/' + t._id, { method: 'PATCH', body: { title: title.trim() } })) }
  const remove = (t) => window.confirm(tr('"{0}" සදහටම මකන්නද?', nameOf(t))) && act(() => api('/docs/' + t._id, { method: 'DELETE' }))
  return (
    <section className="tpls">
      <div className="starters">
        <button className="tpl-new" onClick={create}><span className="mini-page"><span className="big-plus">+</span></span><b>{tr('මගේම template එකක් හදන්න')}</b><small>{tr('එක පාරක් හදන්න, දිගටම පාවිච්චි කරන්න')}</small></button>
        {list?.map((t) => <Card key={t._id} item={t} free={!user.pro} use={use} edit={() => open(t._id)} rename={() => rename(t)} remove={() => remove(t)} onError={onError} />)}
      </div>
      {list && !list.length && <p className="note">{tr('හදපු paper එකක “සැකැස්ම” එකට ගිහින් “Template එකක් කරන්න” එබුවත් මෙතනට එනවා.')}</p>}
    </section>
  )
}
