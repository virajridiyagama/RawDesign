import { tr } from './i18n.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './api.js'

// Undo history, autosave and save state shared by the design and paper editors.
export function useDocument(doc, setDoc, makeBody, setError) {
  const hist = useRef({ past: [], future: [], key: '', t: 0 })
  const queue = useRef(Promise.resolve())
  const latest = useRef(doc)
  const body = useRef(makeBody)
  const [status, setStatus] = useState('')
  const [again, setAgain] = useState(0) // goes up when a save failed and is worth trying once more
  const failed = useRef(false)
  latest.current = doc
  body.current = makeBody

  const put = useCallback((data) => { latest.current = { ...latest.current, data, dirty: true }; setDoc((d) => d && { ...d, data, dirty: true }); setStatus('') }, [setDoc])
  // Changes with the same key in quick succession become one undo step.
  const remember = (before, key = '') => {
    const h = hist.current; const now = Date.now()
    if (!key || key !== h.key || now - h.t > 900) h.past = [...h.past.slice(-60), before]
    h.future = []; h.key = key; h.t = now
  }
  const commit = (data, key) => { remember(latest.current.data, key); put(data) }
  const step = (from, to) => {
    const h = hist.current
    if (!h[from].length) return
    const data = h[from].pop()
    h[to].push(latest.current.data); h.key = ''
    put(data)
  }

  const save = useCallback(() => {
    const run = async () => {
      const now = latest.current
      if (!now.dirty && now._id) return now._id
      setStatus(tr('Save වෙමින්…'))
      const what = { ...(await body.current(now)), ...(now.template && { template: true }) }
      const asNew = () => api('/docs', { method: 'POST', body: what })
      // Deleted in another tab while it was open here: what is on the screen is kept as a new file.
      const saved = now._id ? await api('/docs/' + now._id, { method: 'PUT', body: what }).catch((e) => { if (e.status === 404) return asNew(); throw e }) : await asNew()
      if (failed.current) { failed.current = false; setError('') }
      const done = (d) => (d?.key === now.key ? { ...d, _id: saved._id, dirty: d.data !== now.data || d.title !== now.title } : d)
      latest.current = done(latest.current)
      setDoc(done)
      setStatus(tr('Save වුණා'))
      return saved._id
    }
    const next = queue.current.then(run)
    queue.current = next.catch(() => {})
    return next.catch((e) => { setStatus(tr('Save වුණේ නැහැ')); setError(e.message); failed.current = true; if (e.offline || e.status >= 500) setAgain((n) => n + 1); throw e })
  }, [setDoc, setError])
  useEffect(() => {
    if (!doc.dirty) return
    const t = setTimeout(() => save().catch(() => {}), failed.current ? 8000 : 2500)
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => { clearTimeout(t); window.removeEventListener('beforeunload', warn) }
  }, [doc.data, doc.title, doc.dirty, save, again])
  useEffect(() => {
    const back = () => { if (failed.current) save().catch(() => {}) }
    window.addEventListener('online', back)
    return () => window.removeEventListener('online', back)
  }, [save])

  // Called before leaving the editor. False means "stay here".
  const leave = async () => {
    if (!latest.current.dirty) return true
    try { await save(); return true } catch { return window.confirm(tr('Save වුණේ නැහැ. වෙනස්කම් නැතුව ආපසු යන්නද?')) }
  }
  return { latest, put, commit, remember, undo: () => step('past', 'future'), redo: () => step('future', 'past'), canUndo: hist.current.past.length > 0, canRedo: hist.current.future.length > 0, save, leave, status: status || (doc.dirty ? tr('Save කර නැහැ') : '') }
}
