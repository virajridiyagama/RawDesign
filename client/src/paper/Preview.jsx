import { useMemo, useRef } from 'react'
import { tr } from '../i18n.js'
import { SECTION_TYPES, hasParts, itemLabel, normalizePaper, paperProblems, partLabel, startNumbers, subLabel } from '../../../shared/paper.js'
import { KINDS } from '../../../shared/reader.js'
import { changeType, dropQuestion, fillKey, patchQuestion } from '../../../shared/preview.js'
import { Rich } from './PaperPages.jsx'
import { SAY } from './Check.jsx'
import KeyPaste, { WARN } from './KeyPaste.jsx'

const DONE = ['unclear', 'range', 'twice', 'clash'] // these are over once the question has an answer

// The questions as they were understood, to be put right before they become a paper.
export default function Preview({ got, sections, settled, lang, change, undo }) {
  const box = useRef(null)
  const forms = useRef({}) // each question as it was in the kinds it has had
  const at = useRef(0)
  const paper = useMemo(() => normalizePaper({ settings: { style: 'none', lang }, sections }), [sections, lang])
  const starts = startNumbers(paper)
  const problems = useMemo(() => paperProblems(paper).filter((x) => x.q), [paper])
  const all = paper.sections.flatMap((s, si) => s.questions.map((q, i) => ({ s, q, type: s.type, no: starts[si] + i, n: got.origin[q.id]?.n, loose: got.origin[q.id]?.loose && s.type === 'structured' })))
  const entries = useMemo(() => all, [paper, got]) // eslint-disable-line react-hooks/exhaustive-deps
  const doubts = (x) => {
    const mine = problems.filter((p) => p.q === x.q.id)
    const open = mine.some((p) => p.k === 'answer')
    const read = got.warnings.filter((w) => w.n === x.n && w.k !== 'unknown' && !settled.includes(x.q.id) && (open || !DONE.includes(w.k)))
    return [...mine.filter((p) => p.k !== 'answer' || !read.some((w) => DONE.includes(w.k))).map((p) => (p.k === 'answer' ? tr('පිළිතුරක් නැහැ.') : SAY[p.k](p))), ...read.map((w) => WARN[w.k](w))]
  }
  const rows = all.map((x) => ({ ...x, doubts: doubts(x) }))
  const yellow = rows.filter((x) => x.doubts.length).length
  const lost = got.warnings.filter((w) => w.k === 'unknown' || !w.n)
  const next = () => { const list = [...box.current.querySelectorAll('.pv-q.doubt')]; const el = list[at.current++ % list.length]; el?.scrollIntoView({ block: 'center', behavior: 'smooth' }); el?.querySelector('select')?.focus({ preventScroll: true }) }
  const retype = (x, type) => {
    const kept = (forms.current[x.q.id] ||= {})
    kept[x.type] = x.q
    change(changeType(sections, x.q.id, type, lang, kept[type]))
  }
  const answer = (x, to) => change(patchQuestion(sections, x.q.id, to), x.q.id)

  const inner = (x, label) => <div className="pv-part" key={x.id}><b>{label}</b> <Rich>{x.text}</Rich>{x.marks && <small> [{x.marks}]</small>}{x.ans && <p className="pv-ans">{tr('පිළිතුර')}: <Rich>{x.ans}</Rich></p>}{(x.subs || []).map((s, i) => inner(s, subLabel(i)))}{(x.items || []).map((t, i) => inner(t, itemLabel(i)))}</div>
  return (
    <div className="pv-list" ref={box}>
      <h3>{tr('හඳුනාගත්ත ප්‍රශ්න')}</h3>
      <div className="pv-bar" role="status">
        <b>{paper.sections.map((s) => tr(SECTION_TYPES[s.type].label) + ' ' + s.questions.length).join(' · ')}</b>
        {yellow > 0 ? <button type="button" className="pv-next" onClick={next}>{tr('බලන්න ඕන තැන් {0}', yellow)} ↓</button> : rows.length > 0 && <span>✓ {tr('සැක තැන් නැහැ.')}</span>}
        {undo && <button type="button" onClick={undo}>↶ {tr('ආපසු')}</button>}
      </div>
      {lost.length > 0 && <ul className="doubts">{lost.map((w, i) => <li key={i}>{WARN[w.k](w)}</li>)}</ul>}
      <ol>{rows.map((x) => {
        const { q, type } = x
        return (
          <li key={q.id} className={'pv-q' + (x.doubts.length ? ' doubt' : '')}>
            <div className="pv-head">
              <b>{x.no}.</b>{x.n !== undefined && x.n !== x.no && <small>{tr('text එකේ අංකය {0}', x.n)}</small>}
              <select value={type} aria-label={tr('{0} ප්‍රශ්නයේ වර්ගය', x.no)} onChange={(e) => retype(x, e.target.value)}>{Object.keys(KINDS).map((k) => <option key={k} value={k}>{tr(SECTION_TYPES[k].label)}</option>)}</select>
              {q.marks && <small>{tr('ලකුණු')} {q.marks}</small>}
              <button type="button" className="pv-drop" aria-label={tr('{0} ප්‍රශ්නය අයින් කරන්න', x.no)} title={tr('අයින් කරන්න')} onClick={() => change(dropQuestion(sections, q.id))}>✕</button>
            </div>
            <div className="pv-text"><Rich>{q.text}</Rich></div>
            {type === 'mcq' && <div className="pv-options" role="group" aria-label={tr('{0} ප්‍රශ්නයේ නිවැරදි පිළිතුර', x.no)}>{q.options.map((o, i) => <button type="button" key={i} aria-pressed={q.correct === i + 1} onClick={() => answer(x, { correct: q.correct === i + 1 ? undefined : i + 1 })}><b>({i + 1})</b> <span><Rich>{o}</Rich></span>{q.correct === i + 1 && <i aria-hidden="true">✓</i>}</button>)}</div>}
            {type === 'tf' && <div className="pv-options" role="group" aria-label={tr('{0} ප්‍රශ්නයේ නිවැරදි පිළිතුර', x.no)}>{['✓', '✗'].map((v) => <button type="button" key={v} aria-pressed={q.ans === v} onClick={() => answer(x, { ans: q.ans === v ? '' : v })}>{v} {v === '✓' ? tr('නිවැරදි') : tr('වැරදි')}</button>)}</div>}
            {hasParts(type) && q.parts.map((p, i) => inner(p, partLabel(i)))}
            {q.ans && type !== 'tf' && <p className="pv-ans">{type === 'mcq' ? tr('හේතුව') : tr('පිළිතුර')}: <Rich>{q.ans}</Rich></p>}
            {q.points?.map((p) => <p className="pv-ans" key={p.id}>• <Rich>{p.text}</Rich> [{p.marks}]</p>)}
            {x.doubts.length > 0 && <ul className="doubts">{x.doubts.map((d, i) => <li key={i}>{d}</li>)}</ul>}
          </li>
        )
      })}</ol>
      {rows.length > 0 && <KeyPaste entries={entries} onFill={(list) => change(fillKey(sections, list, lang), ...list.map((r) => r.id))} />}
    </div>
  )
}
