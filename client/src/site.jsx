// Header, footer and information pages of the public site.
import { Suspense, useEffect, useState } from 'react'
import { Guard, later } from './lazy.jsx'
import { BRAND, Logo } from './brand.jsx'
import { tr } from './i18n.js'
import { Film } from './Tutorial.jsx'
import { FAQ, PLANS, TEXT, TRIAL_DAYS, UPDATED } from './content.jsx'
import Subscription from './Plans.jsx'

// Fill these in when they are known. While empty, the links lead to the
// Contact page, which shows a marked placeholder.
export const CONTACT = {
  whatsapp: '94723612940', // digits with the country code
  facebook: '', // full address of the page
  email: '',
}

const Guide = later(() => import('./Guide.jsx'))
const phone = '072 361 2940'

export const Todo = ({ children }) => <mark className="todo">[{children}]</mark>

// Information pages live at #/name so each has its own link and works with Back.
const routeOf = () => window.location.hash.match(/^#\/([a-z]+)$/)?.[1] || ''
export function useRoute() {
  const [route, setRoute] = useState(routeOf)
  useEffect(() => {
    const change = () => { setRoute(routeOf()); if (routeOf()) window.scrollTo(0, 0) }
    window.addEventListener('hashchange', change)
    window.addEventListener('popstate', change)
    return () => { window.removeEventListener('hashchange', change); window.removeEventListener('popstate', change) }
  }, [])
  return [PAGES[route] ? route : '', () => setRoute(routeOf())]
}

const LINKS = [['features', 'Features', tr('පහසුකම්')], ['templates', 'Templates', 'Templates'], ['price', 'Price', tr('මිල')]]

export function SiteHeader({ onAuth, langButton }) {
  const [open, setOpen] = useState(false)
  const shut = () => setOpen(false)
  const auth = (mode) => { shut(); onAuth(mode) }
  return (
    <header className="bar site-bar"><nav className="inner" aria-label={tr('ප්‍රධාන menu')}>
      <a className="home-link" href="#top" onClick={shut} aria-label={BRAND.name}><Logo /></a>
      {langButton}
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-menu" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
      <div id="site-menu" className={'site-menu' + (open ? ' open' : '')}>
        {LINKS.map(([id, , name]) => <a key={id} href={'#' + id} onClick={shut}>{name}</a>)}
        <a href="#/help" onClick={shut}>{tr('උදව්')}</a>
        <button type="button" onClick={() => auth('login')}>Login</button>
        <button type="button" className="primary" onClick={() => auth('register')}>Register</button>
      </div>
    </nav></header>
  )
}

export function SiteFooter() {
  const { whatsapp, facebook } = CONTACT
  const out = { target: '_blank', rel: 'noreferrer' }
  return (
    <footer className="site-footer"><div className="inner">
      <div><Logo /><p>{BRAND.tagline}</p></div>
      <nav aria-label={tr('පිටු')}>
        {['guide', 'plans', 'about', 'contact', 'faq'].map((k) => <a key={k} href={'#/' + k}>{PAGES[k].title}</a>)}
      </nav>
      <nav aria-label={tr('නීති')}>
        {['privacy', 'terms', 'refund'].map((k) => <a key={k} href={'#/' + k}>{PAGES[k].title}</a>)}
      </nav>
      <nav aria-label={tr('සම්බන්ධ වෙන්න')}>
        <a href={'https://wa.me/' + whatsapp} {...out}>WhatsApp</a>
        <a {...(facebook ? { href: facebook, ...out } : { href: '#/contact' })}>Facebook</a>
      </nav>
      <small>© {new Date().getFullYear()} {BRAND.name}</small>
    </div></footer>
  )
}

export const Questions = () => <div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>

// Price and announcement are typed into the admin panel.
let told
export const useSite = () => {
  const [site, setSite] = useState({ price: '', announcement: '' })
  useEffect(() => { (told ||= fetch('/api/public').then((r) => (r.ok ? r.json() : {})).catch(() => ({}))).then((s) => setSite((now) => ({ ...now, ...s }))) }, [])
  return site
}
export function Announcement({ user }) {
  const { announcement, type, audience, maintenance } = useSite()
  if (maintenance) return <p className="announce warn" role="status">{tr(maintenance)}</p>
  const forMe = !audience || audience === 'all' || (audience === 'visitors' && !user) || (audience === 'free' && user && !user.pro) || (audience === 'pro' && user?.pro)
  return announcement && forMe ? <p className={'announce ' + type} role="status">{announcement}</p> : null
}

export function Plans({ onAuth }) {
  const { price } = useSite()
  return (
    <div className="plans">
      <div className="card">
        <h3>{tr('නොමිලේ')}</h3>
        <p>{tr('Account එක නොමිලේ. හැම මාසෙකම නොමිලේ downloads ගණනක් ලැබෙනවා.')}</p>
        {onAuth && <button type="button" onClick={() => onAuth('register')}>Register</button>}
      </div>
      <div className="card">
        <h3>Pro</h3>
        {price ? <p className="price"><b>{price}</b></p> : PLANS.map(([name, cost]) => <p className="price" key={cost}><b>{cost}</b> <small>{name}</small></p>)}
        <p>{tr('අලුත් account එකකට දවස් {0}ක් Pro නොමිලේ.', TRIAL_DAYS)}</p>
        <p><a href="#/plans">{tr('Plans වල සම්පූර්ණ විස්තර')}</a></p>
        <ul>
          <li>{tr('සීමාවක් නැති downloads.')}</li>
          <li>{tr('Word download, logo, පිළිතුරු පත්‍රය, premium templates.')}</li>
          <li>Brand kit, Resize.</li>
          <li>{tr('Photo background අයින් කිරීම.')}</li>
          <li>{tr('පසුබිම නැති PNG සහ දෙගුණයක් ලොකු files.')}</li>
        </ul>
      </div>
    </div>
  )
}

const WhatsApp = () => <a href={'https://wa.me/' + CONTACT.whatsapp} target="_blank" rel="noreferrer">{phone}</a>

// A page written in content.jsx. A paragraph that ends with a colon and a space leads to the number.
const Written = ({ name }) => TEXT[name].map(([heading, parts], i) => (
  <section key={i}>
    {heading && <h2>{heading}</h2>}
    {parts.map((p, k) => (Array.isArray(p) ? <ul key={k}>{p.map((x) => <li key={x}>{x}</li>)}</ul> : <p key={k}>{p}{p.endsWith(': ') && <WhatsApp />}</p>))}
  </section>
))
const Dated = () => <p className="note">{tr('අන්තිමට වෙනස් කළේ')}: {UPDATED}</p>

const PAGES = {
  plans: { title: 'Subscription', wide: true, body: (p) => <Subscription {...p} /> },
  about: { title: tr('අපි ගැන'), body: () => <Written name="about" /> },
  contact: {
    title: tr('සම්බන්ධ වෙන්න'),
    body: () => (
      <>
        <p>{tr('ප්‍රශ්න, Pro ගැනීම, ගෙවීම් සහ අදහස් සඳහා අපිට message එකක් දාන්න.')}</p>
        <dl>
          <dt>WhatsApp</dt><dd><WhatsApp /></dd>
          <dt>Facebook</dt><dd>{CONTACT.facebook ? <a href={CONTACT.facebook}>{CONTACT.facebook}</a> : <Todo>{tr('Facebook link එක තවම දාලා නැහැ')}</Todo>}</dd>
          {CONTACT.email && <><dt>Email</dt><dd><a href={'mailto:' + CONTACT.email}>{CONTACT.email}</a></dd></>}
        </dl>
      </>
    ),
  },
  guide: { title: tr('Paper එකක් හදන හැටි'), wide: true, body: (p) => <Guard><Suspense fallback={<p>Loading…</p>}><Guide {...p} /></Suspense></Guard> },
  help: { title: tr('උදව්'), body: () => <><Film /><p><a className="button gold" href="#/guide">{tr('පියවරෙන් පියවර guide එක')} →</a></p><Written name="help" /><p><a href="#/faq">{tr('නිතර අහන ප්‍රශ්න')}</a> · <a href="#/contact">{tr('සම්බන්ධ වෙන්න')}</a></p></> },
  faq: { title: 'FAQ', heading: tr('නිතර අහන ප්‍රශ්න'), body: () => <Questions /> },
  privacy: { title: tr('පෞද්ගලිකත්වය'), body: () => <><Dated /><Written name="privacy" /></> },
  terms: { title: tr('කොන්දේසි'), body: () => <><Dated /><Written name="terms" /></> },
  refund: { title: tr('මුදල් ආපසු ගෙවීම'), body: () => <><Dated /><Written name="refund" /></> },
}

export function InfoPage({ route, user, onAuth, act }) {
  const page = PAGES[route]
  useEffect(() => {
    const before = document.title
    document.title = `${page.title} | ${BRAND.name}`
    return () => { document.title = before }
  }, [page])
  return (
    <article className={'inner info' + (page.wide ? ' wide' : '')}>
      <h1>{page.heading || page.title}</h1>
      {page.body({ user, onAuth, act })}
    </article>
  )
}
