// Word to PDF, PDF to Word and old fonts to Unicode, all in the browser. Files are let go as soon as the page is left.
import { useEffect, useRef, useState } from 'react'
import { api, download } from '../api.js'
import { tr } from '../i18n.js'
import Converter from '../Converter.jsx'
import FilePick from './FilePick.jsx'
import { loadPdf, sayError, takeFile } from './open.js'

const WAYS = [['pdf', 'PDF → Word'], ['word', 'Word → PDF'], ['fm', 'FM → Unicode']]
const count = (kind) => api('/exports', { method: 'POST', body: { kind } })
const stem = (name) => name.replace(/\.[^.]+$/, '') || 'file'
const size = (n) => (n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.ceil(n / 1000) + ' KB')
export const wrongKind = () => Object.assign(new Error('kind'), { code: 'kind' })

function PdfToWord({ refreshUser }) {
  const [file, setFile] = useState(null); const [busy, setBusy] = useState(''); const [error, setError] = useState(''); const [got, setGot] = useState(null); const [done, setDone] = useState(null)
  const page = (n, all) => setBusy(tr('පිටුව {0} / {1}…', n, all))
  const run = async (fn) => { setError(''); setBusy(tr('කියවනවා…')); try { await fn() } catch (e) { setError(sayError(e)) } setBusy('') }
  const pick = (f) => run(async () => {
    setGot(null); setDone(null); setFile(null)
    const x = await takeFile(f); if (x.kind !== 'pdf') throw wrongKind()
    // pdf.js takes the bytes away from whoever gives them, so each reading gets its own copy.
    setGot(await (await loadPdf()).readPdf(x.bytes.slice(), page)); setFile({ ...x, size: f.size })
  })
  const make = (same) => run(async () => {
    const words = await import('./toDocx.js')
    const blob = same ? await words.picturesToDocx(await (await loadPdf()).pdfPictures(file.bytes.slice(), page)) : await words.blocksToDocx(got)
    await count('Convert PDF to Word'); refreshUser()
    const url = URL.createObjectURL(blob); download(url, stem(file.name) + '.docx'); setTimeout(() => URL.revokeObjectURL(url), 60000)
    setDone({ size: blob.size })
  })
  const scan = got && got.scans > got.pages / 2
  return (
    <>
      <FilePick onFile={pick} busy={busy} accept=".pdf,application/pdf" title={file ? file.name : tr('PDF file එකක් තෝරන්න')} />
      {error && <p className="error" role="alert">{error}</p>}
      {file && got && <div className="conv-out">
        <p>{tr('පිටු {0}', got.pages)} · {size(file.size)}{got.fm && ' · ' + tr('FM අකුරු Unicode කළා')}</p>
        {scan && <p className="announce warn">{tr('මේක scan කරපු PDF එකක්. ඇතුළේ තියෙන්නේ photo විතරයි, type කරපු අකුරු නැහැ. වෙනස් කරන්න පුළුවන් Word එකක් හදන්න බැහැ.')}</p>}
        {!scan && got.broken && <p className="announce warn">{tr('මේ PDF එකේ සිංහල අකුරු හරියට save වෙලා නැහැ. සමහර වචන වැරදි වෙන්න පුළුවන්, කියවලා බලන්න.')}</p>}
        {got.cut && <p className="announce warn">{tr('මුල් පිටු {0} විතරයි ගත්තේ.', got.pages)}</p>}
        <div className="row wrap">
          {!scan && <button type="button" className="gold" disabled={Boolean(busy)} onClick={() => make(false)}>{tr('වෙනස් කරන්න පුළුවන් Word එකක්')}</button>}
          <button type="button" className={scan ? 'gold' : ''} disabled={Boolean(busy)} onClick={() => make(true)}>{tr('හරියටම එකම පෙනුම (photo විදිහට)')}</button>
        </div>
        {!scan && <p className="note">{tr('වෙනස් කරන්න පුළුවන් එකේ අකුරු සහ පින්තූර එනවා. වගු, ඉරි, පිටුවේ හැඩය ටිකක් වෙනස් වෙනවා.')}</p>}
        {done && <p role="status">✓ {tr('Download වුණා')} · {size(done.size)}</p>}
      </div>}
    </>
  )
}

function WordToPdf({ refreshUser }) {
  const [file, setFile] = useState(null); const [busy, setBusy] = useState(''); const [error, setError] = useState(''); const [info, setInfo] = useState(null)
  const box = useRef(null); const paper = useRef(null)
  const pick = async (f) => {
    setError(''); setBusy(tr('කියවනවා…')); setFile(null); setInfo(null); paper.current = null; box.current.replaceChildren()
    try {
      const x = await takeFile(f); if (x.kind !== 'docx') throw wrongKind()
      const { showWord } = await import('./showWord.js')
      const r = await showWord(x.bytes, box.current); paper.current = r; setInfo(r); setFile({ ...x, size: f.size })
    } catch (e) { setError(sayError(e)) }
    setBusy('')
  }
  useEffect(() => () => document.body.classList.remove('printing-word'), [])
  const print = async () => {
    setError(''); setBusy(tr('PDF එක හදනවා…'))
    try {
      await count('Convert Word to PDF'); refreshUser()
      const { printWord } = await import('./showWord.js')
      await printWord(box.current, paper.current, stem(file.name))
    } catch (e) { setError(e.message) }
    setBusy('')
  }
  return (
    <>
      <FilePick onFile={pick} busy={busy} accept=".docx" title={file ? file.name : tr('Word (.docx) file එකක් තෝරන්න')} />
      {error && <p className="error" role="alert">{error}</p>}
      {file && <div className="conv-out">
        <p>{size(file.size)}{info?.fm && ' · ' + tr('FM අකුරු Unicode කළා')}</p>
        <div className="row wrap"><button type="button" className="gold" disabled={Boolean(busy)} onClick={print}>{tr('PDF එක ගන්න')}</button></div>
        <p className="note">{tr('එන window එකේ printer එක විදිහට “Save as PDF” තෝරලා Save ඔබන්න. Save කරන්න කලින් පහළින් පිටු බලන්න. Word එකේ පිටු බෙදෙන තැන් ටිකක් වෙනස් වෙන්න පුළුවන්.')}</p>
      </div>}
      <div className="word-view" ref={box} />
    </>
  )
}

export default function Convert({ refreshUser }) {
  const [way, setWay] = useState('pdf')
  return (
    <>
      <h1>{tr('File converter')}</h1>
      <div className="row wrap chips conv-ways" role="group" aria-label={tr('File converter')}>{WAYS.map(([k, n]) => <button key={k} aria-pressed={way === k} onClick={() => setWay(k)}>{n}</button>)}</div>
      {way === 'fm' ? <Converter /> : <div className="card converter">
        {way === 'pdf' ? <PdfToWord refreshUser={refreshUser} /> : <WordToPdf refreshUser={refreshUser} />}
        <p className="note">🔒 {tr('Files ඔබේ computer එකෙන් පිටට යන්නේ නැහැ. අපේ server එකේ, database එකේ කිසිවක් save වෙන්නේ නැහැ. මේ පිටුවෙන් අයින් වුණාම ඉබේම මැකෙනවා.')}</p>
      </div>}
    </>
  )
}
