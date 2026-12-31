import { useMemo, useState } from 'react'
import { tr } from '../i18n.js'
import { readKey } from '../../../shared/preview.js'

// Why an answer was not put in, or needs a second look.
export const WARN = {
  unclear: (x) => (x.n ? tr('{0} ප්‍රශ්නයේ පිළිතුර තේරුම් ගන්න බැරි වුණා: “{1}”. ඒක හිස්ව තිබ්බා.', x.n, x.raw) : tr('මේ පේළිය තේරුම් ගන්න බැරි වුණා: “{0}”', x.raw)),
  range: (x) => tr('{0} ප්‍රශ්නයේ එහෙම පිළිතුරක් නැහැ: “{1}”. ඒක හිස්ව තිබ්බා.', x.n, x.raw),
  unknown: (x) => tr('අංක {0} ප්‍රශ්නයක් නැහැ: “{1}”', x.n, x.raw),
  twice: (x) => tr('{0} ප්‍රශ්නයට පිළිතුරු දෙකක් දීලා තියෙනවා. හිස්ව තිබ්බා.', x.n),
  many: (x) => tr('අංක {0} ප්‍රශ්න කිහිපයක් තියෙනවා. මොකටද කියලා විශ්වාස නැති නිසා දැම්මේ නැහැ.', x.n),
  clash: (x) => tr('{0} ප්‍රශ්නයට තැන් දෙකක වෙනස් පිළිතුරු දෙකක් තියෙනවා. හිස්ව තිබ්බා.', x.n),
  maybe: (x) => tr('{0} ප්‍රශ්නය: “{1}” කියන්නේ අංකයද පිළිතුරේ වචනද කියලා බලන්න.', x.n, x.raw),
  kept: (x) => tr('{0} ප්‍රශ්නයේ තිබුණු පිළිතුර එහෙමම තිබ්බා. ලැයිස්තුවේ තියෙන්නේ: “{1}”', x.n, x.raw),
}
const show = (v) => (typeof v === 'number' ? `(${v})` : v.length > 60 ? v.slice(0, 60) + '…' : v)

// Only the answers, brought after the questions. An answer that is there already is changed only when the teacher says so.
export default function KeyPaste({ entries, onFill }) {
  const [text, setText] = useState('')
  const [said, setSaid] = useState('')
  const { rows, warnings } = useMemo(() => readKey(entries, text), [entries, text])
  const fresh = rows.filter((r) => !r.change && !r.same)
  const changes = rows.filter((r) => r.change)
  const same = rows.length - fresh.length - changes.length
  const fill = (list) => { onFill(list); setSaid(tr('පිළිතුරු {0}ක් දැම්මා.', list.length)); if (!warnings.length) setText('') }
  return (
    <details className="key-paste">
      <summary>{tr('පිළිතුරු ටික වෙනම paste කරන්න')}</summary>
      <p className="note">{tr('ප්‍රශ්න අංකයත් එක්ක දාන්න: 1-3, 2-1 හෝ 1. ආ 2. ඇ')}</p>
      <textarea rows="4" value={text} onChange={(e) => { setText(e.target.value); setSaid('') }} aria-label={tr('පිළිතුරු ලැයිස්තුව')} placeholder={'1-3, 2-1, 3-4'} />
      {text.trim() && <div className="key-found" role="status">
        <b>{rows.length ? tr('පිළිතුරු {0}ක් හඳුනාගත්තා.', rows.length) : tr('පිළිතුරක් හඳුනාගන්න බැරි වුණා.')}</b>{same > 0 && <> {tr('{0}ක් දැනටමත් ඒ විදිහටම තියෙනවා.', same)}</>}
        {warnings.length > 0 && <ul className="doubts">{warnings.map((w, i) => <li key={i}>{WARN[w.k](w)}</li>)}</ul>}
        {changes.length > 0 && <><p>{tr('මේවාට දැනටමත් වෙන පිළිතුරක් තියෙනවා. වෙනස් කරන්නද?')}</p><ul className="key-changes">{changes.map((r) => <li key={r.id}><b>{r.n}.</b> {show(r.from)} → <b>{show(r.to || r.text)}</b></li>)}</ul></>}
      </div>}
      {said && <p className="note" role="status">✓ {said}</p>}
      <div className="row wrap">
        {(fresh.length > 0 || !changes.length) && <button type="button" className="primary" disabled={!fresh.length} onClick={() => fill(fresh)}>{changes.length ? tr('හිස් ඒවාට විතරක් දාන්න ({0})', fresh.length) : tr('පිළිතුරු දාන්න')}</button>}
        {changes.length > 0 && <button type="button" onClick={() => fill([...fresh, ...changes])}>{tr('පරණ ඒවාත් වෙනස් කරන්න ({0})', fresh.length + changes.length)}</button>}
      </div>
    </details>
  )
}
