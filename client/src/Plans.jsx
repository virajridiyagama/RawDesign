// The subscription page: what each plan holds, what it costs and how to get it.
import { useState } from 'react'
import { api, setToken } from './api.js'
import { CONTACT } from './site.jsx'
import { PLANS, TRIAL_DAYS } from './content.jsx'
import { lang } from './i18n.js'

const L = (si, en) => (lang === 'en' ? en : si)
const PERKS = [L('සීමාවක් නැති downloads', 'Unlimited downloads'), L('Word download', 'Word download'), L('RawDesign ලකුණ නැති files', 'No RawDesign mark')]
const NOTES = [L('නිතර paper හදන්නේ නැති කාලවලට.', 'For the months you need it.'), L('මාසිකව ගන්නවාට වඩා 16%ක් අඩුයි.', '16% less than paying monthly.'), L('මාසිකව ගන්නවාට වඩා 33%ක් අඩුයි.', '33% less than paying monthly.')]
const ROWS = [
  [L('Paper සහ design editor, සිංහල typing, voice', 'Paper and design editor, Sinhala typing, voice'), '✓', '✓'],
  [L('සාමාන්‍ය templates', 'Standard templates'), '✓', '✓'],
  [L('මාසෙකට PDF / පින්තූර downloads', 'PDF and picture downloads a month'), '3', L('සීමාවක් නැහැ', 'Unlimited')],
  [L('Files වල RawDesign ලකුණ', 'RawDesign mark on files'), L('තියෙනවා', 'Yes'), L('නැහැ', 'No')],
  [L('Word download', 'Word download'), '—', '✓'],
  [L('Paper එකේ logo, පිළිතුරු පත්‍රය', 'Logo on papers, answer sheet'), '—', '✓'],
  [L('Marking scheme හදන එක සහ බලන එක', 'Writing and viewing marking schemes'), '✓', '✓'],
  [L('Marking scheme download (PDF, Word)', 'Marking scheme download (PDF, Word)'), '—', '✓'],
  [L('ප්‍රශ්න බැංකුවේ ප්‍රශ්න', 'Questions in the question bank'), '50', '2000'],
  [L('A/L Science templates', 'A/L science templates'), '—', '✓'],
  [L('Brand kit, Resize, background අයින් කිරීම', 'Brand kit, resize, background removal'), '—', '✓'],
]
const date = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

function Password() {
  const [form, setForm] = useState({ current: '', next: '' })
  const [said, setSaid] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    try {
      const r = await api('/auth/password', { method: 'POST', body: form })
      setToken(r.token)
      setForm({ current: '', next: '' })
      setSaid(L('Password එක වෙනස් වුණා. අනිත් devices වලින් logout වෙනවා.', 'Password changed. Other devices are signed out.'))
    } catch (err) { setSaid(err.message) }
  }
  return (
    <details className="card"><summary>{L('Password එක වෙනස් කරන්න', 'Change your password')}</summary>
      <form className="password-form" onSubmit={submit}>
        <label>{L('දැනට තියෙන password', 'Current password')}<input type="password" autoComplete="current-password" value={form.current} onChange={set('current')} required /></label>
        <label>{L('අලුත් password (අකුරු 8+)', 'New password (8 or more)')}<input type="password" autoComplete="new-password" value={form.next} onChange={set('next')} required minLength={8} /></label>
        <button className="primary">{L('වෙනස් කරන්න', 'Change')}</button>
        {said && <p role="status">{said}</p>}
      </form>
    </details>
  )
}

export default function Subscription({ user, onAuth }) {
  const ask = (name, cost) => 'https://wa.me/' + CONTACT.whatsapp + '?text=' + encodeURIComponent(`RawDesign Pro - ${name} (${cost}). Email: ${user?.email || ''}`)
  const now = !user ? null : user.trial ? L(`Pro trial එකේ තව දවස් ${user.trial}ක් තියෙනවා.`, `${user.trial} days left in your Pro trial.`)
    : user.pro ? L('ඔබ Pro plan එකේ.', 'You are on Pro.') + (user.proUntil ? ' ' + L('ඉවර වෙන දිනය: ', 'Ends: ') + date(user.proUntil) : '')
      : L(`ඔබ නොමිලේ plan එකේ. මේ මාසයේ downloads ${user.used} / ${user.freeLimit}.`, `You are on the free plan. Downloads this month: ${user.used} / ${user.freeLimit}.`)
  return (
    <div className="subscribe">
      {now && <p className="card now"><b>{now}</b></p>}
      <p>{L(`අලුත් account එකකට දවස් ${TRIAL_DAYS}ක් Pro නොමිලේ. Card එකක් ඕන නැහැ.`, `A new account gets Pro free for ${TRIAL_DAYS} days. No card needed.`)}</p>
      <div className="tiers">
        <div className="card">
          <h3>{L('නොමිලේ', 'Free')}</h3><p className="cost"><b>Rs 0</b></p>
          <ul><li>{L('මාසෙට downloads 3', '3 downloads a month')}</li><li>{L('සාමාන්‍ය templates', 'Standard templates')}</li></ul>
          {!user && <button type="button" onClick={() => onAuth?.('register')}>Register</button>}
        </div>
        {PLANS.map(([name, cost], i) => (
          <div className={'card' + (i === 1 ? ' best' : '')} key={cost}>
            <h3>{name}</h3><p className="cost"><b>{cost}</b></p><p>{NOTES[i]}</p>
            <ul>{PERKS.map((x) => <li key={x}>{x}</li>)}</ul>
            {user ? <a className="button gold" href={ask(name, cost)} target="_blank" rel="noreferrer">{L('මේක ගන්න', 'Choose this')}</a>
              : <button type="button" className="gold" onClick={() => onAuth?.('register')}>{L('නොමිලේ පටන් ගන්න', 'Start free')}</button>}
          </div>
        ))}
      </div>
      <h2>{L('Plans දෙකේ වෙනස', 'What each plan holds')}</h2>
      <div className="compare"><table><thead><tr><th></th><th>{L('නොමිලේ', 'Free')}</th><th>Pro</th></tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]}>{r.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table></div>
      <h2>{L('Pro ගන්නේ මෙහෙමයි', 'How to get Pro')}</h2>
      <ol>
        <li>{L('උඩින් plan එකක් ඔබන්න. ඔබේ email එක සමඟ WhatsApp message එකක් හැදෙනවා.', 'Press a plan above. A WhatsApp message with your email is made ready.')}</li>
        <li>{L('අපි ගෙවීම් විස්තර එවනවා.', 'We reply with the payment details.')}</li>
        <li>{L('ගෙවීම තහවුරු වුණාම account එක Pro වෙනවා.', 'Once the payment is confirmed, your account becomes Pro.')}</li>
      </ol>
      <p><a href="#/refund">{L('මුදල් ආපසු ගෙවීමේ ප්‍රතිපත්තිය', 'Refund policy')}</a> · <a href="#/faq">FAQ</a></p>
      {user && <Password />}
    </div>
  )
}
