// Large screens are fetched when they are first needed, and quietly in advance once the page is idle.
import { Component, lazy } from 'react'
import { tr } from './i18n.js'

const all = []
export const later = (load) => { all.push(load); return lazy(load) }
export const fetchAll = () => {
  if (navigator.connection?.saveData) return
  const next = (i) => { if (i < all.length) all[i]().catch(() => {}).then(() => idle(() => next(i + 1))) }
  const idle = window.requestIdleCallback ? (fn) => window.requestIdleCallback(fn, { timeout: 4000 }) : (fn) => setTimeout(fn, 300)
  idle(() => next(0))
}

// After an update of the site, a page left open asks for files that are gone: opening it again brings the new ones.
export class Guard extends Component {
  state = { bad: false }
  static getDerivedStateFromError(e) { if (/dynamically imported module|importing a module|module script|Failed to fetch/i.test(e?.message)) return { bad: true }; throw e }
  render() { return this.state.bad ? <div className="card auth"><p>{tr('Site එක අලුත් වෙලා. පිටුව ආයෙත් open කරන්න.')}</p><button className="primary" onClick={() => window.location.reload()}>{tr('ආයෙත් open කරන්න')}</button></div> : this.props.children }
}
