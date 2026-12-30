import { useState } from 'react'
import { LibraryDialog, addToLibrary, urlToFile } from './Library.jsx'
import { api, download } from './api.js'
import { tr } from './i18n.js'
import { shrinkFile } from './studio/render.js'

const LOOKS = [
  ['', tr('මම කියන විදිහටම'), ''], ['photo', 'Photo', 'Realistic photograph with natural light.'], ['draw', tr('චිත්‍රයක්'), 'Clean modern flat illustration.'],
  ['water', tr('දිය සායම්'), 'Soft watercolour painting.'], ['3d', '3D', 'Polished 3D render with soft studio light.'], ['back', tr('පසුබිමක්'), 'Abstract decorative background for a poster, low detail in the middle.'],
  ['line', tr('පාට කරන්න රේඛා'), 'Black line drawing on a pure white background, no shading, suitable for a printed worksheet.'],
]
const SHAPES = [['1:1', 'Post'], ['3:4', 'A4 cover'], ['9:16', 'Story'], ['16:9', 'Presentation'], ['4:3', tr('Paper එකට')]]
export const nearestRatio = (w, h) => SHAPES.map(([r]) => r).sort((a, b) => { const d = (r) => { const [x, y] = r.split(':'); return Math.abs(Math.log(x / y / (w / h))) }; return d(a) - d(b) })[0]

// Prompt, and if wanted one of the teacher's pictures, in; a new picture out.
export default function AiImage({ user, refreshUser, start = '1:1', actions }) {
  const [prompt, setPrompt] = useState('')
  const [look, setLook] = useState('')
  const [ratio, setRatio] = useState(start)
  const [noText, setNoText] = useState(true)
  const [source, setSource] = useState('')
  const [picking, setPicking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [made, setMade] = useState([])
  const left = Math.max(0, user.ai.limit - user.ai.used)
  if (!user.ai.on) return <div className="ai"><p>{tr('AI පින්තූර tool එක තවම on කරලා නැහැ.')}</p>{user.role === 'admin' ? <p className="note">{tr('Google Gemini API key එකක් අරගෙන server එකේ .env file එකේ GEMINI_API_KEY එකට දාලා server එක restart කරන්න. හැම පින්තූරයකටම Google ගාස්තුවක් අය කරනවා.')}</p> : <p className="note">{tr('Site එකේ admin මේක on කළාම මෙතනින් පින්තූර හදන්න පුළුවන්.')}</p>}</div>

  const take = async (file) => { setError(''); try { setSource((await shrinkFile(file, 1280)).url) } catch (e) { setError(e.message) } }
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setError('')
    try {
      const { url } = await api('/ai/image', { method: 'POST', body: { prompt: [prompt.trim(), LOOKS.find(([k]) => k === look)[2]].filter(Boolean).join('\n'), image: source, ratio, noText } })
      const file = await urlToFile(url)
      const small = await shrinkFile(file, 1600)
      setMade((m) => [small, ...m])
      // A full library must not lose a picture that has already been paid for.
      addToLibrary(file, prompt.slice(0, 80)).catch((x) => setError(x.message))
    } catch (x) { setError(x.message) }
    setBusy(false); refreshUser()
  }
  return (
    <div className="ai">
      <form onSubmit={go}>
        <label>{tr('මොන වගේ පින්තූරයක්ද ඕන?')}<textarea rows="4" maxLength={1300} required minLength={3} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={tr('උදා: විද්‍යාගාරයක බීකර සහ අන්වීක්ෂයක්, නිල් පාට පසුබිමක්')} /></label>
        {source ? <div className="picture"><img src={source} alt="" /><div className="grow"><p className="note">{tr('AI එක මේ පින්තූරය අනුව හදයි.')}</p><button type="button" onClick={() => setSource('')}>{tr('අයින් කරන්න')}</button></div></div>
          : <div className="row wrap"><label className="pick">{tr('Photo එකක් දෙන්න')}<input type="file" accept="image/*" onChange={(e) => { if (e.target.files[0]) take(e.target.files[0]); e.target.value = '' }} /></label><button type="button" onClick={() => setPicking(true)}>{tr('මගේ uploads')}</button></div>}
        <fieldset><legend>{tr('විලාසය')}</legend><div className="row wrap">{LOOKS.map(([k, n]) => <button type="button" key={k} aria-pressed={look === k} onClick={() => setLook(k)}>{n}</button>)}</div></fieldset>
        <fieldset><legend>{tr('හැඩය')}</legend><div className="row wrap">{SHAPES.map(([r, n]) => <button type="button" key={r} aria-pressed={ratio === r} onClick={() => setRatio(r)}>{n}</button>)}</div></fieldset>
        <label className="tick"><input type="checkbox" checked={noText} onChange={(e) => setNoText(e.target.checked)} /> {tr('පින්තූරයේ අකුරු එපා (අකුරු පස්සේ editor එකෙන් දාන්න)')}</label>
        <button className="primary" disabled={busy || !left}>{busy ? tr('හැදෙමින්… විනාඩියක් විතර යයි') : tr('පින්තූරය හදන්න')}</button>
        <p className="note">{tr('මේ මාසයේ ඉතිරි: {0} / {1}', left, user.ai.limit)}</p>
        <p className="note">{tr('ඔබ දෙන photo එක Google Gemini වෙත යනවා. දෙමාපියන්ගේ අවසරය නැතුව ළමයින්ගේ photo දාන්න එපා.')}</p>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="made" aria-live="polite">{made.map((m, i) => <figure key={made.length - i}><img src={m.url} alt="" /><div className="row wrap">{actions.map(([n, fn]) => <button key={n} onClick={() => fn(m)}>{n}</button>)}<button onClick={() => download(m.url, 'rawdesign-ai.webp')}>Download</button></div></figure>)}</div>
      {picking && <LibraryDialog close={() => setPicking(false)} onPick={async (u) => take(await urlToFile(u.url))} />}
    </div>
  )
}
