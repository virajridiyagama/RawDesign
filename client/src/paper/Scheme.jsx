import { useMemo, useState } from 'react'
import { tr } from '../i18n.js'
import { SECTION_TYPES, WORDS, choiceCount, hasParts, holdsWork, isAnswered, isChoice, itemLabel, marksClash, partLabel, questionLabel, sectionLabel, startNumbers, subLabel, uid } from '../../../shared/paper.js'
import { fillKey } from '../../../shared/preview.js'
import { Rich } from './PaperPages.jsx'
import KeyPaste from './KeyPaste.jsx'

const swap = (list, id, change) => list.map((x) => (x.id === id ? { ...x, ...change } : x))

// The answers of a run of numbered questions typed in one go: 4132...
function QuickKey({ s, onKeys }) {
  const [typed, setTyped] = useState('')
  const saved = s.questions.map((q) => q.correct || '-').join('').replace(/-+$/, '')
  const type = (v) => {
    // A number the question does not have becomes a gap, so the ones after it stay on their own questions.
    const keys = [...v.replace(/[^0-9-]/g, '')].slice(0, s.questions.length).map((k, i) => (Number(k) >= 1 && Number(k) <= choiceCount(s.type, s.questions[i]) ? k : '-'))
    setTyped(keys.join(''))
    onKeys(s.questions.map((q, i) => Number(keys[i]) || null))
  }
  return <label className="quick-key">{tr('පිළිතුරු අංක එක දිගට type කරන්න')}<input inputMode="numeric" autoComplete="off" spellCheck={false} value={typed.replace(/-+$/, '') === saved ? typed : saved} maxLength={s.questions.length} placeholder="4132…" onChange={(e) => type(e.target.value)} /><small>{tr('දන්නේ නැති එකකට - ගහන්න.')}</small></label>
}

// The box for a ready list of answers. When the numbers start again in each part, the part is chosen first.
function PastedKey({ paper, edit }) {
  const [part, setPart] = useState('')
  const starts = startNumbers(paper)
  const sections = paper.sections.filter((s) => s.questions.length)
  const again = sections.length > 1 && (paper.settings.unit || !paper.settings.continuous)
  const chosen = again ? sections.find((s) => s.id === part) || sections[0] : null
  const key = JSON.stringify([chosen?.id, starts, paper.sections])
  const entries = useMemo(() => paper.sections.flatMap((s, si) => (chosen && s !== chosen ? [] : s.questions.map((q, i) => ({ q, type: s.type, n: (paper.settings.unit ? 1 : starts[si]) + i })))), [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return <>
    {again && <label className="mini">{tr('පිළිතුරු paste කරන කොටස')}<select value={chosen.id} onChange={(e) => setPart(e.target.value)}>{paper.sections.map((s, i) => s.questions.length > 0 && <option key={s.id} value={s.id}>{sectionLabel(paper, i)} {tr(SECTION_TYPES[s.type].label)}</option>)}</select></label>}
    <KeyPaste key={chosen?.id} entries={entries} onFill={(rows) => edit((p) => ({ ...p, sections: fillKey(p.sections, rows, p.settings.lang) }))} />
  </>
}

// Where the answers and the way marks are given are written. The page beside it shows the finished scheme.
export default function Scheme({ paper, pro, text, edit, patchSection, patchQ, picture }) {
  const { sections, scheme } = paper
  const starts = startNumbers(paper)
  const all = sections.flatMap((s) => s.questions.map((q) => [s, q]))
  const left = all.filter(([s, q]) => !isAnswered(q, s.type))
  const set = (change, key) => edit((p) => ({ ...p, scheme: { ...p.scheme, ...change } }), key)
  const goTo = (id) => document.getElementById('ms-' + id)?.scrollIntoView({ block: 'center', behavior: 'smooth' })

  const answerBox = (x, name, put) => text(x.ans || '', (v) => put({ ans: v }, 'ans'), { multiline: true, rows: 2, placeholder: tr('පිළිතුර ලියන්න'), 'aria-label': tr('{0} පිළිතුර', name) })
  // The answer, a picture of it, and how its marks are given.
  const answer = (x, name, put, image) => (
    <>
      {answerBox(x, name, put)}
      {(x.points || []).map((p, i) => <div className="row point" key={p.id}>
        {text(p.text, (v) => put({ points: swap(x.points, p.id, { text: v }) }, p.id), { multiline: true, rows: 1, placeholder: tr('ලකුණු ලැබෙන කරුණ'), 'aria-label': tr('කරුණ {0}', i + 1) })}
        <input className="point-marks" value={p.marks} maxLength={20} placeholder={tr('ලකුණු')} aria-label={tr('කරුණ {0} ලකුණු', i + 1)} onChange={(e) => put({ points: swap(x.points, p.id, { marks: e.target.value }) }, p.id + 'm')} />
        <button aria-label={tr('මකන්න')} onClick={() => put({ points: x.points.filter((y) => y.id !== p.id) })}>✕</button></div>)}
      <div className="row wrap"><button onClick={() => put({ points: [...(x.points || []), { id: uid(), text: '', marks: '' }] })}>{tr('+ ලකුණු බෙදීම')}</button>{!x.ansImage && image}</div>
      {x.ansImage && image}
    </>
  )

  return (
    <div className="scheme">
      <h3>{tr('Marking scheme')}</h3>
      <p className="note">{tr('පිළිතුරු මෙතන ලියන්න. Marking scheme එක දකුණු පැත්තේ ඉබේම හැදෙනවා.')}{!pro && <> {tr('Download කරන්න Pro plan එක ඕන.')} <span className="pro-tag">Pro</span></>}</p>
      {all.length > 0 && <div className="scheme-state"><progress max={all.length} value={all.length - left.length} aria-label={tr('පිළිතුරු දාපු ප්‍රශ්න')} /><span>{tr('ප්‍රශ්න {0}න් {1}කට පිළිතුරු දාලා', all.length, all.length - left.length)}</span>{left.length > 0 && <button onClick={() => goTo(isChoice(left[0][0].type) ? left[0][0].id : left[0][1].id)}>{tr('ඊළඟ හිස් එකට')}</button>}</div>}
      {all.length > 0 && <PastedKey paper={paper} edit={edit} />}
      <label className="tick"><input type="checkbox" checked={scheme.questions} onChange={(e) => set({ questions: e.target.checked })} /> {tr('ප්‍රශ්නත් එක්ක පෙන්වන්න')}</label>
      <label>{tr('ලකුණු දෙන අයට විශේෂ උපදෙස් (එක පේළියකට එකක්)')}{text(scheme.notes, (v) => set({ notes: v }, 'msnotes'), { multiline: true, rows: 2 })}</label>

      {sections.map((s, si) => {
        const work = holdsWork(s)
        if (!s.questions.length && !work) return null
        const putS = (change, key) => patchSection(s.id, change, key && 'ms' + key)
        return (
          <div className="sec" key={s.id} id={'ms-' + s.id}>
            <b className="scheme-head"><span className="sec-no">{sectionLabel(paper, si).replace('.', '') || '•'}</span><span><Rich>{s.title || tr('නිදහස් කොටස')}</Rich></span></b>
            {work && !s.questions.length && answer(s, s.title || '', putS, picture(s, putS))}
            {isChoice(s.type) && <>
              <QuickKey s={s} onKeys={(keys) => patchSection(s.id, (now) => ({ questions: now.questions.map((q, i) => ({ ...q, correct: keys[i] })) }), 'keys')} />
              <label className="mini">{tr('එක පිළිතුරකට ලකුණු')}<input type="number" min="0" max="20" step="0.5" value={s.each ?? 1} onChange={(e) => putS({ each: e.target.value }, 'each')} /></label>
              <div className="key-list">{s.questions.map((q, i) => <div key={q.id} id={'ms-' + q.id}>
                <b>{questionLabel(paper, starts[si], i, s)}</b>
                <span role="group" aria-label={tr('ප්‍රශ්නය {0}', questionLabel(paper, starts[si], i, s))}>{Array.from({ length: choiceCount(s.type, q) }, (_, k) => <button key={k} className="right-answer" aria-pressed={q.correct === k + 1} onClick={() => patchQ(s.id, q.id, { correct: q.correct === k + 1 ? null : k + 1 })}>{k + 1}</button>)}</span>
                <details open={Boolean(q.ans) || undefined}><summary>{tr('හේතුව')}</summary><p className="q-peek"><Rich>{q.text}</Rich></p>{answerBox(q, questionLabel(paper, starts[si], i, s), (change, key) => patchQ(s.id, q.id, change, key))}</details>
              </div>)}</div>
            </>}
            {!isChoice(s.type) && s.questions.map((q, i) => {
              const n = questionLabel(paper, starts[si], i, s)
              const put = (change, key) => patchQ(s.id, q.id, change, key)
              const clash = marksClash(q, s.type)
              const parts = hasParts(s.type) ? q.parts : []
              const putPart = (id, change, key) => patchQ(s.id, q.id, (now) => ({ parts: swap(now.parts, id, change) }), key && id + key)
              const putSub = (p, x, change, key) => putPart(p.id, { subs: swap(p.subs, x.id, change) }, key && x.id + key)
              return (
                <div className={'scheme-q' + (isAnswered(q, s.type) ? ' done' : '')} key={q.id} id={'ms-' + q.id}>
                  <div className="row"><p className="q-peek grow"><b>{n}</b> <Rich>{q.text}</Rich></p><label className="mini">{tr('ලකුණු')}<input type="number" min="0" max="100" value={q.marks || ''} onChange={(e) => put({ marks: e.target.value }, 'marks')} /></label></div>
                  {clash && <p className="clash" role="status">{tr('ප්‍රශ්නයට ලකුණු {0}යි, කොටස් වල එකතුව {1}යි.', ...clash)}</p>}
                  {s.type === 'tf' ? <div className="row">{['✓', '✗'].map((v) => <button key={v} aria-pressed={q.ans === v} onClick={() => put({ ans: q.ans === v ? '' : v })}>{v} {v === '✓' ? tr('නිවැරදි') : tr('වැරදි')}</button>)}</div>
                    : s.type === 'match' ? text(q.answer, (v) => put({ answer: v }, 'answer'), { 'aria-label': tr('{0} පිළිතුර', n), placeholder: tr('ගැළපෙන පිළිතුර') })
                      : parts.length === 0 && answer(q, n, put, picture(q, put))}
                  {parts.map((p, k) => <div className="scheme-part" key={p.id}>
                    <div className="row"><p className="q-peek grow"><b>{partLabel(k)}</b> <Rich>{p.text}</Rich></p><label className="mini">{tr('ලකුණු')}<input type="number" min="0" max="100" value={p.marks || ''} onChange={(e) => putPart(p.id, { marks: e.target.value }, 'marks')} /></label></div>
                    {(p.subs.length === 0 || p.ans) && answerBox(p, partLabel(k), (change, key) => putPart(p.id, change, key))}
                    {p.subs.map((x, m) => <div className="scheme-part" key={x.id}>
                      <div className="row"><p className="q-peek grow"><b>{subLabel(m)}</b> <Rich>{x.text}</Rich></p><label className="mini">{tr('ලකුණු')}<input type="number" min="0" max="100" value={x.marks || ''} onChange={(e) => putSub(p, x, { marks: e.target.value }, 'marks')} /></label></div>
                      {(x.items.length === 0 || x.ans) && answerBox(x, partLabel(k) + subLabel(m), (change, key) => putSub(p, x, change, key))}
                      {x.items.map((t, j) => <div className="scheme-part" key={t.id}><p className="q-peek"><b>{itemLabel(j)}</b> <Rich>{t.text}</Rich></p>{answerBox(t, itemLabel(j), (change, key) => putSub(p, x, { items: swap(x.items, t.id, change) }, key && t.id + key))}</div>)}
                    </div>)}
                  </div>)}
                  <details open={Boolean(q.aim || q.outcomes || q.note || (parts.length > 0 && (q.ans || q.points?.length))) || undefined}><summary>{tr('අපේක්ෂණය, ඉගෙනුම් පල, සටහන්')}</summary>
                    {parts.length > 0 && <div className="scheme-part">{answer(q, n, put, picture(q, put))}</div>}
                    <label>{WORDS[paper.settings.lang].aim}{text(q.aim || '', (v) => put({ aim: v }, 'aim'))}</label>
                    <label>{WORDS[paper.settings.lang].outcomes} {tr('(එක පේළියකට එකක්)')}{text(q.outcomes || '', (v) => put({ outcomes: v }, 'outcomes'), { multiline: true, rows: 2 })}</label>
                    <label>{WORDS[paper.settings.lang].note}{text(q.note || '', (v) => put({ note: v }, 'note'), { multiline: true, rows: 2 })}</label>
                  </details>
                </div>
              )
            })}
          </div>
        )
      })}
      {!all.length && !sections.some(holdsWork) && <p className="note">{tr('මුලින් ප්‍රශ්න ටික ලියන්න.')}</p>}
    </div>
  )
}
