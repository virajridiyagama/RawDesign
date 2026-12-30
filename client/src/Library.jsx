import { useEffect, useState } from 'react'
import { api } from './api.js'
import { tr } from './i18n.js'
import { shrinkFile } from './studio/render.js'

// The teacher's own pictures, kept in the account and shared by every design and paper.
let cache = null
const watchers = new Set()
const publish = (list) => { cache = list; watchers.forEach((f) => f(list)) }
export const forgetLibrary = () => { cache = null }

export const urlToFile = async (url) => (await fetch(url)).blob()
export async function addToLibrary(file, name = file.name || '') {
  const [big, small] = [await shrinkFile(file, 1600), await shrinkFile(file, 260)]
  const saved = await api('/uploads', { method: 'POST', body: { ...big, thumb: small.url, name } })
  if (cache) publish([saved, ...cache])
  return { ...big, _id: saved._id }
}
export const fromLibrary = (id) => api('/uploads/' + id)

export function useLibrary(onError) {
  const [list, setList] = useState(cache)
  useEffect(() => {
    watchers.add(setList)
    if (!cache) api('/uploads').then(publish, (e) => onError(e.message))
    return () => watchers.delete(setList)
  }, [onError])
  const remove = async (id) => {
    if (!window.confirm(tr('මේ පින්තූරය ඔබේ uploads වලින් මකන්නද? දැනටමත් දාලා තියෙන design වලට බලපෑමක් නැහැ.'))) return
    try { await api('/uploads/' + id, { method: 'DELETE' }); publish(cache.filter((u) => u._id !== id)) } catch (e) { onError(e.message) }
  }
  return { list, remove }
}

export function UploadButton({ onError, onDone, children }) {
  const [busy, setBusy] = useState(false)
  const go = async (e) => {
    const files = [...e.target.files]; e.target.value = ''
    setBusy(true); onError('')
    for (const f of files) { try { const u = await addToLibrary(f); await onDone?.(u) } catch (x) { onError(x.message); break } }
    setBusy(false)
  }
  return <label className="upload" aria-busy={busy}>{busy ? tr('Upload වෙමින්…') : children}<input type="file" accept="image/*" multiple disabled={busy} onChange={go} /></label>
}

export function LibraryGrid({ onPick, onError }) {
  const { list, remove } = useLibrary(onError)
  const pick = (u) => fromLibrary(u._id).then(onPick, (e) => onError(e.message))
  if (!list) return <p>Loading…</p>
  if (!list.length) return <p className="note">{tr('තවම upload කරපු පින්තූර නැහැ. School logo, රූප සටහන්, photo මෙතන දාලා තියාගන්න.')}</p>
  return <div className="library">{list.map((u) => <figure key={u._id}>
    <button onClick={() => pick(u)} disabled={!onPick} aria-label={u.name || tr('පින්තූරය')}><img src={u.thumb} alt="" style={{ aspectRatio: `${u.w} / ${u.h}` }} /></button>
    <button className="drop" onClick={() => remove(u._id)} aria-label={tr('මකන්න')}>✕</button>
  </figure>)}</div>
}

export function LibraryDialog({ onPick, close }) {
  const [error, setError] = useState('')
  return (
    <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && close()} onKeyDown={(e) => e.key === 'Escape' && close()}>
      <section className="dialog big" role="dialog" aria-modal="true" aria-label={tr('මගේ uploads')}>
        <button className="shut" onClick={close} aria-label={tr('වහන්න')}>✕</button>
        <h2>{tr('මගේ uploads')}</h2>
        {error && <p className="error">{error}</p>}
        <UploadButton onError={setError}>{tr('අලුත් පින්තූර upload කරන්න')}</UploadButton>
        <LibraryGrid onError={setError} onPick={(u) => { onPick(u); close() }} />
      </section>
    </div>
  )
}
