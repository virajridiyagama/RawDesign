import { tr } from '../i18n.js'
import { useMemo, useState } from 'react'
import { SECTION_TYPES, gradeLabel, uid } from '../../../shared/paper.js'
import { KINDS, aiRequest, readPaper } from '../../../shared/reader.js'
import SInput from '../SInput.jsx'
import Preview from './Preview.jsx'
import { textFrom } from '../pasteText.js'
import { placePictures } from '../../../shared/flow.js'
import FilePick from '../files/FilePick.jsx'
import { fileForQuestions, sayError, shrinkPicture } from '../files/open.js'

const SITES = [['ChatGPT', 'https://chatgpt.com/'], ['Gemini', 'https://gemini.google.com/app'], ['Claude', 'https://claude.ai/new']]
const EXAMPLE = '1. ජලයේ සූත්‍රය කුමක්ද?\n(1) $CO_2$\n(2) $H_2O$\n(3) $O_2$\nපිළිතුර: 2\n\n2. ප්‍රභාසංස්ලේෂණය යනු කුමක්ද? [5]\nපිළිතුර: ශාක ආලෝකයෙන් ආහාර නිපදවීම'
const LEVELS = [['mixed', tr('මිශ්‍ර')], ['easy', tr('ලේසි')], ['medium', tr('මධ්‍යම')], ['hard', tr('අමාරු')]]

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { return false }
}

// The teacher takes the ready request to a free AI, brings the answer back, and it becomes a paper with its marking scheme.
export default function AiPaper({ lang, start, inside, first = 'paste', given = '', close, onDone, doneLabel }) {
  const [mode, setMode] = useState(first === 'file' ? 'paste' : first)
  const [f, setF] = useState({ school: start?.school || '', subject: start?.subject || '', grade: start?.grade || '', topic: start?.topic || '', lang: start?.lang || lang, level: 'mixed', options: 4 })
  const [counts, setCounts] = useState({ mcq: 10, short: 0, structured: 2, essay: 0, blank: 0, tf: 0 })
  const [copied, setCopied] = useState('')
  const [text, setText] = useState(given)
  const [blocked, setBlocked] = useState(false)
  const [file, setFile] = useState(null) // what a Word or PDF file gave: { name, list, ... }
  const [busy, setBusy] = useState('')
  const [fileError, setFileError] = useState('')
  const [keep, setKeep] = useState(false)
  const request = useMemo(() => aiRequest({ ...f, mode, counts }), [f, mode, counts])
  // Text brought from elsewhere keeps the language it was in.
  const language = mode !== 'new' && text.trim() ? (/[\u0D80-\u0DFF]/.test(text) ? 'si' : 'en') : f.lang
  const read = useMemo(() => readPaper(text, language), [text, language])
  // What the teacher put right in the list below. From then on the text itself is locked, so nothing is undone by a stray key.
  const [edited, setEdited] = useState(null) // { got, medium, now, past: [] }, now = { sections, settled }
  const { got, medium } = edited || { got: read, medium: language }
  const { sections, settled } = edited?.now || { sections: got.sections, settled: [] }
  const all = sections.flatMap((s) => s.questions)
  const correct = (next, ...ids) => setEdited({ got, medium, now: { sections: next, settled: [...settled, ...ids] }, past: [...(edited?.past || []), { sections, settled }] })
  const undo = edited?.past.length ? () => setEdited(edited.past.length > 1 ? { ...edited, now: edited.past.at(-1), past: edited.past.slice(0, -1) } : null) : null
  const unlock = () => window.confirm(tr('ලැයිස්තුවේ කරපු වෙනස්කම් නැති වෙනවා. Text එක වෙනස් කරන්නද?')) && setEdited(null)
  const asked = Object.values(counts).reduce((a, b) => a + b, 0)
  const set = (k) => (v) => setF({ ...f, [k]: v })
  const change = (fn) => (v) => { setCopied(''); fn(v) }
  const copy = async () => setCopied(await copyText(request) ? 'yes' : 'no')
  const bring = async (f) => {
    if (text.trim() && !window.confirm(tr('දැනට තියෙන text එක වෙනුවට file එක දාන්නද?'))) return
    setBusy(tr('කියවනවා…')); setFileError(''); setFile(null); setEdited(null)
    try { const x = await fileForQuestions(f, (n, count) => setBusy(tr('පිටුව {0} / {1}…', n, count))); setText(x.text); setFile({ ...x, name: f.name }) } catch (e) { setFileError(sayError(e)) }
    setBusy('')
  }
  const done = async (e) => { e.preventDefault(); if (!all.length || busy) return
    let sections = edited?.now.sections || got.sections; const assets = {}
    if (file?.list.length) {
      setBusy(tr('පින්තූර දානවා…'))
      const used = new Set([...JSON.stringify(sections).matchAll(/\[Picture (\d+)\]/g)].map((m) => Number(m[1]))); const ready = new Map()
      for (const n of used) { const p = file.list[n - 1] && await shrinkPicture(file.list[n - 1]); if (p) { const id = uid(); assets[id] = p; ready.set(n, { asset: id, w: Math.max(15, Math.min(70, Math.round(p.w / 9))) }) } }
      sections = placePictures(sections, (n) => ready.get(n)); setBusy('')
    }
    onDone({ ...got, sections, assets, keep, header: { topic: f.topic, ...got.header, subject: f.subject || got.header.subject || '', grade: gradeLabel(f.grade || got.header.grade, medium), ...(f.school && { school: f.school }) } }, medium) }
  const putIn = (value, box) => setText((now) => (box ? now.slice(0, box.selectionStart) + value + now.slice(box.selectionEnd) : value))
  const fromClipboard = async () => {
    try {
      const [item] = await navigator.clipboard.read()
      const read = async (type) => (item.types.includes(type) ? (await item.getType(type)).text() : '')
      const kinds = { 'text/plain': await read('text/plain'), 'text/html': await read('text/html') }
      putIn(textFrom({ getData: (k) => kinds[k] })); setBlocked(false)
    } catch { setBlocked(true) }
  }
  // What is typed here is not lost to a stray click outside.
  const leave = () => (!text.trim() || window.confirm(tr('Paste කරපු දේ අයින් කරලා වහන්නද?'))) && close()

  return (
    <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && !text.trim() && close()}><form className="dialog big ai-paper" role="dialog" aria-modal="true" aria-label={tr('ඉක්මනින් paper එකක්')} onSubmit={done} onPaste={(e) => e.stopPropagation()}>
      <button type="button" className="shut" onClick={leave} aria-label={tr('වහන්න')}>✕</button>
      <h2>{tr('ඉක්මනින් paper එකක්')}</h2>
      <div className="row ai-modes" role="group" aria-label={tr('කරන්න ඕන දේ')}>
        <button type="button" aria-pressed={mode === 'paste'} onClick={change(() => setMode('paste'))}>{tr('Text එක මගේ ළඟ තියෙනවා')}</button>
        <button type="button" aria-pressed={mode === 'new'} onClick={change(() => setMode('new'))}>{tr('AI එකෙන් ප්‍රශ්න ගන්න ඕන')}</button>
        <button type="button" aria-pressed={mode === 'scan'} onClick={change(() => setMode('scan'))}>{tr('Photo / PDF එකක් type කරවන්න')}</button>
      </div>

      {mode !== 'paste' && <>
      <h3><span>1</span>{mode === 'new' ? tr('මොන වගේ ප්‍රශ්නද?') : tr('Paper එකේ photo ලෑස්ති කරගන්න')}</h3>
      {mode === 'new' ? <>
        <div className="bank-tags">
          <label>{tr('විෂය')}<SInput value={f.subject} maxLength={120} onChange={change(set('subject'))} /></label>
          <label>{tr('ශ්‍රේණිය')}<SInput value={f.grade} maxLength={60} onChange={change(set('grade'))} /></label>
          <label>{tr('පාඩම / මාතෘකාව')}<SInput value={f.topic} maxLength={200} onChange={change(set('topic'))} /></label>
          <label>{tr('Medium එක')}<select value={f.lang} onChange={(e) => change(set('lang'))(e.target.value)}><option value="si">සිංහල</option><option value="en">English</option></select></label>
          <label>{tr('අමාරුකම')}<select value={f.level} onChange={(e) => change(set('level'))(e.target.value)}>{LEVELS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          <label>{tr('MCQ වල පිළිතුරු ගණන')}<select value={f.options} onChange={(e) => change(set('options'))(Number(e.target.value))}>{[3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></label>
        </div>
        <div className="ai-counts">{Object.keys(KINDS).map((k) => <label key={k}>{tr(SECTION_TYPES[k].label)}<input type="number" min="0" max="50" value={counts[k]} onChange={(e) => change(setCounts)({ ...counts, [k]: Math.max(0, Math.min(50, Math.floor(Number(e.target.value)) || 0)) })} /></label>)}</div>
        {asked > 30 && <p className="note">{tr('ප්‍රශ්න 30කට වඩා එක පාර ඉල්ලුවොත් AI එක අඩුවෙන් දෙන්න පුළුවන්. දෙපාරකට ගන්න එක හොඳයි.')}</p>}
      </> : <p className="note">{tr('පහළ request එක AI එකට දාද්දී paper එකේ photo හරි PDF එක හරි ඒකටම attach කරන්න. ඔබට පාවිච්චි කරන්න අයිතිය තියෙන papers විතරක් දාන්න. සිසුන්ගේ නම්, ලකුණු තියෙන photo දාන්න එපා.')}</p>}

      <h3><span>2</span>{tr('Request එක AI එකට දෙන්න')}</h3>
      <div className="row wrap">
        <button type="button" className="primary" disabled={mode === 'new' && (!asked || !(f.subject.trim() || f.topic.trim()))} onClick={copy}>{copied === 'yes' ? '✓ ' + tr('Copy වුණා') : tr('Request එක copy කරන්න')}</button>
        {SITES.map(([name, url]) => <a key={name} className="ai-site" href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}
      </div>
      {mode === 'new' && !(f.subject.trim() || f.topic.trim()) && <p className="note">{tr('විෂය හරි පාඩම හරි ලියන්න.')}</p>}
      <p className="note">{tr('ඕන එකක් open කරලා paste කරන්න. ඒ sites අපේ නෙවෙයි. ඒවායේ නොමිලේ account එකත් ඇති.')}</p>
      <details open={copied === 'no' || undefined}><summary>{copied === 'no' ? tr('ඉබේම copy වුණේ නැහැ. මේක තෝරලා copy කරන්න.') : tr('Request එක බලන්න')}</summary><textarea readOnly rows="8" value={request} aria-label={tr('AI එකට දෙන request එක')} onFocus={(e) => e.target.select()} /></details>

      </>}

      <h3>{mode !== 'paste' && <span>3</span>}{mode === 'paste' ? tr('ප්‍රශ්න ටික මෙතන paste කරන්න') : tr('AI එක දුන්න උත්තරය මෙතන paste කරන්න')}</h3>
      {mode !== 'new' && <FilePick onFile={bring} busy={busy} title={file ? file.name : tr('Word / PDF file එකක් දාන්න')} />}
      {fileError && <p className="error" role="alert">{fileError}</p>}
      {file && <div className="file-notes" role="status">
        {file.scans > 0 && <p className="announce warn">{tr('මේ PDF එකේ පිටු {0}ක් scan කරපු photo. ඒවායේ අකුරු කියවන්න බැහැ.', file.scans)} <button type="button" onClick={() => setMode('scan')}>{tr('නොමිලේ AI එකකින් type කරවන්න')}</button></p>}
        {file.broken && <p className="announce warn">{tr('මේ PDF එකේ සිංහල අකුරු හරියට save වෙලා නැහැ. සමහර වචන වැරදි වෙන්න පුළුවන්, කියවලා බලන්න.')}</p>}
        <p className="note">{[file.fm && tr('FM අකුරු Unicode කළා'), file.list.length > 0 && tr('පින්තූර {0}ක් හම්බුණා. [Picture 1] වගේ තියෙන තැන්වලට ඒවා වැටෙනවා.', file.list.length), file.skipped > 0 && tr('පින්තූර / හැඩ {0}ක් ගන්න බැරි වුණා. ඒවා ඔබ දාන්න ඕන.', file.skipped), file.cut && tr('මුල් පිටු {0} විතරයි ගත්තේ.', file.pages)].filter(Boolean).join(' · ')}</p>
      </div>}
      {mode === 'paste' && !text && <p className="note">{tr('ChatGPT, Gemini, Word වගේ ඕන තැනකින් copy කරපු text එකක් දාන්න. ප්‍රශ්න, පිළිතුරු, ලකුණු app එක වෙන් කරගන්නවා.')}</p>}
      <div className="paste-box"><textarea rows={all.length ? 5 : mode === 'paste' ? 11 : 7} readOnly={Boolean(edited)} autoFocus={mode === 'paste' && first !== 'file'} value={text} onChange={(e) => setText(e.target.value)} onPaste={(e) => { if (edited) return; const got = textFrom(e.clipboardData); if (got && got !== e.clipboardData.getData('text/plain')) { e.preventDefault(); putIn(got, e.target) } }} aria-label={tr('ප්‍රශ්න තියෙන text එක')} placeholder={EXAMPLE} />
        {!text && <button type="button" className="primary" onClick={fromClipboard}>{tr('Paste කරන්න')}</button>}</div>
      {edited && <p className="note">{tr('ලැයිස්තුව වෙනස් කරපු නිසා text එක lock වෙලා.')} <button type="button" onClick={unlock}>{tr('Text එක වෙනස් කරන්න')}</button></p>}
      {blocked && !text && <p className="note" role="status">{tr('Browser එක ඉඩ දුන්නේ නැහැ. කොටුව ඔබලා Ctrl + V ඔබන්න. Phone එකේ නම් තද කරලා ඉඳලා Paste තෝරන්න.')}</p>}
      {text.trim() && (!got.sections.length || got.drawn > 0 || got.unread.length > 0) && <div className="ai-got" role="status">
        {!got.sections.length && <b>{tr('ප්‍රශ්නයක් හොයාගන්න බැරි වුණා. උත්තරය සම්පූර්ණයෙන් copy කළාද බලන්න.')}</b>}
        {got.drawn > 0 && <p>{tr('රූප සටහන් {0}ක් ඔබ දාන්න ඕන. [ ] ඇතුළේ විස්තරේ තියෙනවා.', got.drawn)}</p>}
        {got.unread.length > 0 && <details><summary>{tr('පේළි {0}ක් paper එකට ගත්තේ නැහැ', got.unread.length)}</summary><pre>{got.unread.join('\n')}</pre></details>}
      </div>}
      {got.sections.length > 0 && <Preview key={text} got={got} sections={sections} settled={settled} lang={medium} change={correct} undo={undo} />}
      {all.length > 0 && !inside && <div className="bank-tags">
        <label>{tr('පාසල / ආයතනය')}<SInput value={f.school} maxLength={160} onChange={set('school')} /></label>
        {mode !== 'new' && <><label>{tr('විෂය')}<SInput value={f.subject || got.header.subject || ''} maxLength={120} onChange={set('subject')} /></label><label>{tr('ශ්‍රේණිය')}<SInput value={f.grade || got.header.grade || ''} maxLength={60} onChange={set('grade')} /></label></>}
      </div>}
      {all.length > 0 && !inside && <div className="keep-row"><label className="check"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> {tr('මේ ප්‍රශ්න බැංකුවටත් දාන්න')}</label>{keep && <label>{tr('පාඩම / මාතෘකාව')}<SInput value={f.topic} maxLength={120} onChange={set('topic')} /></label>}</div>}
      {(all.length > 0 || mode !== 'paste') && <p className="ai-care">{tr('AI එකට වරදින්න පුළුවන්. පන්තියට දෙන්න කලින් ප්‍රශ්න සහ පිළිතුරු ඔක්කොම බලන්න.')}</p>}
      <div className="pv-foot"><button className="gold" disabled={!all.length || Boolean(busy)}>{doneLabel}{all.length > 0 && ' (' + tr('ප්‍රශ්න {0}', all.length) + ')'}</button></div>
    </form></div>
  )
}
