import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { api, download, getToken, setToken } from './api.js'
import { TRIAL_DAYS } from './content.jsx'
import AuthShow from './AuthShow.jsx'
import { BRAND, Logo } from './brand.jsx'
import { lang, setLang, tr } from './i18n.js'
import { Guard, fetchAll, later } from './lazy.jsx'
import { newTemplate, nextPaper, withMine } from '../../shared/paper.js'
import { forgetLibrary } from './Library.jsx'
import Landing from './Landing.jsx'
import { TypingContext } from './SInput.jsx'
import { Announcement, InfoPage, SiteFooter, SiteHeader, useRoute } from './site.jsx'
import { blankDesign, fromOldDesign, uid, withBackground } from './studio/model.js'
import { Ico } from './studio/shapes.jsx'

const Dashboard = later(() => import('./Dashboard.jsx'))
const PaperStudio = later(() => import('./paper/PaperStudio.jsx'))
const Studio = later(() => import('./studio/Studio.jsx'))
const DiaryMaker = later(() => import('./studio/DiaryMaker.jsx'))
const Convert = later(() => import('./files/Convert.jsx'))
const Guide = later(() => import('./Guide.jsx'))
const Designer = later(() => import('./Designer.jsx'))
const KINDS = { cover: tr('Cover පිටුව'), post: 'Post design' }
const Wait = ({ children }) => <Guard><Suspense fallback={<p className="auth">Loading…</p>}>{children}</Suspense></Guard>

function Auth({ onLogin, start, back, header }) {
  const [mode, setMode] = useState(start)
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    try {
      const r = await api('/auth/' + mode, { method: 'POST', body: form })
      setToken(r.token)
      onLogin(r.user)
    } catch (err) { setError(err.message) }
  }
  return (
    <>{header}<div className="auth-page calm"><div className="auth-two"><AuthShow /><form className="card auth" onSubmit={submit}>
      <Logo />
      <h1>{mode === 'login' ? tr('ආයුබෝවන්, ගුරුතුමනි') : tr('Account එකක් හදමු')}</h1>
      <p>{tr('ප්‍රශ්න පත්‍ර, cover පිටු සහ post එකම තැනකින්.')}</p>
      {mode === 'register' && <label>{tr('නම')}<input autoComplete="name" value={form.name} onChange={set('name')} required /></label>}
      {mode === 'register' && <label>{tr('Phone number')}<input type="tel" autoComplete="tel" placeholder="07XXXXXXXX" value={form.phone} onChange={set('phone')} required /></label>}
      {mode === 'register' && <p className="note">{tr('දවස් {0}ක් Pro නොමිලේ. Card එකක් ඕන නැහැ.', TRIAL_DAYS)}</p>}
      <label>Email<input type="email" autoComplete="email" value={form.email} onChange={set('email')} required /></label>
      <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={set('password')} required minLength={8} /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary">{mode === 'login' ? 'Login' : tr('Account එකක් හදන්න')}</button>
      <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
        {mode === 'login' ? tr('අලුත් account එකක්') : tr('දැනටමත් account එකක් තියෙනවා')}
      </button>
      <button type="button" className="link" onClick={back}>{tr('← මුල් පිටුවට')}</button>
    </form></div></div><SiteFooter /></>
  )
}

// Form-based designer, only for covers and posts saved before the free editor existed.
function Editor({ doc, setDoc, back, leaveRef, refreshUser, onError }) {
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const canvas = useRef(null)
  const [printImage, setPrintImage] = useState('')
  const title = () => String(doc.data.fields.title || '').slice(0, 160)
  const change = (data) => { setDoc({ ...doc, data, dirty: true }); setStatus('') }

  useEffect(() => {
    if (!doc.dirty) return
    const warn = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [doc.dirty])

  const save = async () => {
    const body = { type: doc.type, title: title(), data: doc.data }
    const saved = await api(doc._id ? '/docs/' + doc._id : '/docs', { method: doc._id ? 'PUT' : 'POST', body })
    setDoc({ ...doc, _id: saved._id, dirty: false })
    setStatus(tr('Save වුණා'))
    return saved._id
  }
  const run = (fn) => async () => {
    setBusy(true)
    try { await fn(); onError('') } catch (e) { onError(e.message) }
    setBusy(false)
    refreshUser()
  }
  const png = run(async () => {
    const url = canvas.current.toDataURL('image/png')
    await api('/exports', { method: 'POST', body: { kind: 'PNG cover/post' } })
    download(url, doc.type + '.png')
  })
  const pdf = run(async () => {
    await api('/exports', { method: 'POST', body: { kind: 'PDF cover/post' } })
    setPrintImage(canvas.current.toDataURL('image/png'))
    await new Promise((r) => setTimeout(r, 400))
    window.print()
  })
  leaveRef.current = () => (!doc.dirty || window.confirm(tr('Save නොකළ වෙනස්කම් නැති වේවි. ආපසු යන්නද?')))

  return (
    <>
      <div className="row wrap toolbar">
        <button onClick={back}>{tr('← ආපසු')}</button>
        <b className="grow">{KINDS[doc.type]}</b>
        <span>{status}</span>
        <button disabled={busy} onClick={run(save)}>Save</button>
        <button className="gold" onClick={() => setDoc({ key: uid(), type: 'design', title: title(), data: fromOldDesign(doc.type, doc.data), dirty: true })}>{tr('අලුත් editor එකේ හදන්න')}</button>
        <button disabled={busy} onClick={png}>PNG</button>
        <button disabled={busy} className="primary" onClick={pdf}>PDF / Print</button>
      </div>
      <Designer kind={doc.type} data={doc.data} onChange={change} canvasRef={canvas} onError={onError} />
      {printImage && <img className={'print-area print-image ' + doc.type} src={printImage} alt="" />}
    </>
  )
}

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))
  const [page, setPage] = useState('home')
  const [want, setWant] = useState('') // what the papers page opens at once: 'paste', 'file', 'new' or 'auto'
  const [doc, setDoc] = useState(null)
  const [sinhala, setSinhala] = useState(lang === 'si')
  const [error, setError] = useState('')
  const [authMode, setAuthMode] = useState('') // '' shows the public home page

  const [route, syncRoute] = useRoute() // '' unless an information page is open

  const refreshUser = useCallback(() => api('/me').then(setUser, (e) => { if (e.status === 401) { setToken(''); setUser(null) } }), [])
  useEffect(() => {
    if (!getToken()) return
    const id = sessionStorage.getItem('open')
    refreshUser().then(() => id && getToken() && api('/docs/' + id).then((d) => { if (!window.history.state?.app) window.history.pushState({ app: true }, ''); setDoc({ key: uid(), ...d }) }, () => {})).finally(() => setLoading(false))
  }, [refreshUser])
  useEffect(() => {
    const key = (e) => { if (e.ctrlKey && e.key.toLowerCase() === 'm') { e.preventDefault(); setSinhala((v) => !v) } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  // The browser's Back button steps through the app instead of leaving it.
  const leaveRef = useRef(null)
  const here = useRef({})
  here.current = { doc, page, authMode }
  // A new screen must not keep the address of the page or section before it.
  const forward = () => { window.history.pushState({ app: true }, '', window.location.pathname + window.location.search); syncRoute() }
  const lastHash = useRef(window.location.hash)
  useEffect(() => {
    const seen = () => { lastHash.current = window.location.hash }
    window.addEventListener('hashchange', seen)
    const pop = async () => {
      const now = here.current
      const moved = window.location.hash !== lastHash.current
      lastHash.current = window.location.hash
      if (now.doc) {
        if (leaveRef.current && !(await leaveRef.current())) return forward()
        setDoc(null); setError('')
      } else if (now.authMode) setAuthMode('')
      else if (!moved && now.page !== 'home') setPage('home') // a footer link or a section is not a step back
    }
    window.addEventListener('popstate', pop)
    return () => { window.removeEventListener('popstate', pop); window.removeEventListener('hashchange', seen) }
  }, [])
  const back = () => window.history.back()
  const showAuth = (m) => { if (!authMode || route) forward(); lastHash.current = window.location.hash; setAuthMode(m); window.scrollTo(0, 0) }

  // Says "still here" while the site is on screen, so the owner can see how many are using it.
  useEffect(() => {
    if (!user?.id) return undefined
    const beat = () => { if (!document.hidden) api('/ping').catch(() => {}) }
    const timer = setInterval(beat, 60000)
    document.addEventListener('visibilitychange', beat)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', beat) }
  }, [user?.id])

  useEffect(() => { if (user?.id) fetchAll() }, [user?.id])

  // Ctrl+P prints the open work only for Pro. Others download with the PDF button, which is counted.
  useEffect(() => { document.body.classList.toggle('may-print', Boolean(user?.pro)) }, [user?.pro])

  // The open file survives a refresh and a change of language.
  useEffect(() => { if (doc?._id) sessionStorage.setItem('open', doc._id); else if (!loading) sessionStorage.removeItem('open') }, [doc?._id, loading])
  const begin = (d) => { setError(''); leaveRef.current = null; forward(); setDoc({ key: uid(), ...d }) }
  const open = (id) => api('/docs/' + id).then(begin, (e) => setError(e.message))
  // From one open file to another: the Back button still leads out of the editor.
  const swapDoc = (d) => { setError(''); leaveRef.current = null; setDoc({ key: uid(), ...d }) }
  const switchDoc = async (id, fresh) => {
    if (leaveRef.current && !(await leaveRef.current())) return
    if (fresh) return swapDoc(fresh)
    api('/docs/' + id).then(swapDoc, (e) => window.alert(e.message))
  }
  const switchLang = async () => { if (!doc || !leaveRef.current || (await leaveRef.current())) setLang(lang === 'si' ? 'en' : 'si') }
  const langButton = <button className="lang" onClick={switchLang} lang={lang === 'si' ? 'en' : 'si'}>{lang === 'si' ? 'English' : 'සිංහල'}</button>

  if (loading) return <p className="auth">Loading…</p>
  if (!user) {
    const header = <SiteHeader onAuth={showAuth} langButton={langButton} />
    if (authMode && !route) return <Auth key={authMode} start={authMode} header={header} back={back} onLogin={(u) => { setUser(u); setAuthMode('') }} />
    return (
      <TypingContext.Provider value={sinhala}>
        {header}
        <Announcement />
        {route ? <InfoPage route={route} onAuth={showAuth} /> : <Landing onAuth={showAuth} />}
        <SiteFooter />
      </TypingContext.Provider>
    )
  }

  const go = async (p, first = '') => {
    if (doc && leaveRef.current && !(await leaveRef.current())) return
    if ((p !== 'home' && page === 'home' && !doc) || route) forward()
    lastHash.current = window.location.hash
    setDoc(null); setPage(p); setWant(first); setError(''); window.scrollTo(0, 0)
  }
  // The buttons of the guide open the real thing.
  const act = (what, make) => {
    if (what === 'starter') return begin({ type: 'paper', title: '', data: withMine(make(), user.mine) })
    if (what === 'template') return begin({ type: 'paper', template: true, title: '', data: withMine(newTemplate(lang), user.mine) })
    return ['paste', 'file', 'new', 'auto'].includes(what) ? go('papers', what) : go(what)
  }
  if (doc && (doc.type === 'design' || doc.type === 'paper')) {
    const Full = doc.type === 'paper' ? PaperStudio : Studio
    return (
      <TypingContext.Provider value={sinhala}>
        <Wait><Full key={doc.key} switchDoc={switchDoc} doc={doc} setDoc={setDoc} user={user} refreshUser={refreshUser} sinhala={sinhala} toggleSinhala={() => setSinhala(!sinhala)} back={back} leaveRef={leaveRef} /></Wait>
      </TypingContext.Provider>
    )
  }
  const side = [['home', 'home', tr('මුල් පිටුව')], ['papers', 'pencil', tr('ප්‍රශ්න පත්‍ර')], ['guide', 'bulb', tr('Paper හදන හැටි')], ['mytemplates', 'layers', tr('මගේ templates')], ['bank', 'book', tr('ප්‍රශ්න බැංකුව')], ['projects', 'folder', tr('මගේ වැඩ')], ['uploads', 'upload', tr('මගේ uploads')], ['templates', 'grid', tr('Design templates')], ['ai', 'spark', tr('AI පින්තූර')], ['convert', 'font', 'Word ↔ PDF'], ['pro', 'crown', user.trial ? tr('Trial: දවස් {0}', user.trial) : user.pro ? 'Pro (active)' : tr('Pro ගන්න')]]

  return (
    <TypingContext.Provider value={sinhala}>
      <header className="bar"><nav className="inner">
        <button className="home-link" onClick={() => go('home')} aria-label={BRAND.name}><Logo /></button>
        {(doc || route || page !== 'home') && <button onClick={back}>{tr('← ආපසු')}</button>}
        {langButton}
        <button className={sinhala ? 'on' : ''} onClick={() => setSinhala(!sinhala)} title="Ctrl + M">{sinhala ? tr('සිංහල typing') : 'English typing'}</button>
        <button onClick={() => { if (!doc?.dirty || window.confirm(tr('Save නොකළ වෙනස්කම් නැති වේවි. Logout වන්නද?'))) { setToken(''); forgetLibrary(); setUser(null); setDoc(null); setPage('home') } }}>Logout</button>
      </nav></header>
      {!doc && <Announcement user={user} />}
      {route && !doc ? <InfoPage route={route} user={user} act={act} /> : <div className={doc ? 'plain' : 'shell'}>
      {!doc && <nav className="sidenav" aria-label={tr('ප්‍රධාන menu')}>{side.map(([k, icon, name]) => <button key={k} className={k === 'pro' ? 'last' : ''} aria-pressed={page === k} onClick={() => go(k)}><Ico name={icon} />{name}</button>)}</nav>}
      <main>
        {error && <p className="error card">{error}</p>}
        {sinhala && doc && <p className="hint">{tr('Singlish වලින් ගහලා space ඔබන්න: amma → අම්ම, ammaa → අම්මා, paasala → පාසල. (th=ත, t=ට, dh=ද, d=ඩ, A=ඇ, uu=ඌ, oo=ඕ, x=ං)')}</p>}
        <Wait>{doc ? <Editor doc={doc} setDoc={setDoc} back={back} leaveRef={leaveRef} refreshUser={refreshUser} onError={setError} />
          : page === 'diary' ? <DiaryMaker user={user} onError={setError} onDone={(data, title) => begin({ type: 'design', title, data, dirty: true })} />
          : page === 'guide' ? <div className="guide-page"><h1>{tr('Paper එකක් හදන හැටි')}</h1><Guide act={act} /></div>
          : page === 'convert' ? <Convert refreshUser={refreshUser} />
          : <Dashboard key={page} view={page} want={want} wanted={() => setWant('')} lang={lang} go={go} user={user} refreshUser={refreshUser} open={open} onError={setError} createPaper={(data, dirty, look) => begin({ type: 'paper', title: '', data: withMine(data, user.mine, look), dirty })}
            createNext={(id) => api('/docs/' + id).then((d) => begin({ type: 'paper', ...nextPaper(d.data, d.title), dirty: true }), (e) => setError(e.message))}
            createTemplate={() => begin({ type: 'paper', template: true, title: '', data: withMine(newTemplate(lang), user.mine) })} fromTemplate={(data) => begin({ type: 'paper', title: '', data: structuredClone(data), dirty: true })}
            createBlank={(w, h) => begin({ type: 'design', title: '', data: blankDesign(w, h) })} createWith={(w, h, url) => begin({ type: 'design', title: '', data: withBackground(blankDesign(w, h), url), dirty: true })} createFrom={(t) => begin({ type: 'design', title: t.name, data: t.make(t.color), dirty: true })} />}</Wait>
      </main>
      </div>}
      {!doc && <SiteFooter />}
    </TypingContext.Provider>
  )
}
