import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { tr } from '../i18n.js'
import { SIZES, fitIn, pickPages, sheetSize, sides } from '../../../shared/sheets.js'

const PX = 96 / 25.4
const sizeName = (k) => `${k} (${SIZES[k].map(Math.round).join(' × ')} mm)`
export const SizeOptions = () => Object.keys(SIZES).map((k) => <option key={k} value={k}>{sizeName(k)}</option>)
const saved = () => { try { const o = JSON.parse(localStorage.getItem('take')); return SIZES[o?.size] ? { size: o.size, layout: ['two', 'booklet'].includes(o.layout) ? o.layout : 'one' } : {} } catch { return {} } }

// Asks for the kind of file, the size of paper and the pages before a paper is taken.
export default function Take({ first, count, scheme, user, busy, close, onPdf, onWord }) {
  const [o, setO] = useState({ kind: first, size: 'A4', layout: 'one', pages: '', ...saved() })
  const box = useRef(null)
  useEffect(() => {
    box.current.querySelector('[aria-pressed=true]')?.focus()
    const key = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const word = o.kind === 'word'
  const picked = pickPages(o.pages, count)
  const list = sides(picked, o.layout)
  const [w, h] = sheetSize(o.size, o.layout)
  const go = (e) => {
    e.preventDefault()
    try { localStorage.setItem('take', JSON.stringify({ size: o.size, layout: o.layout })) } catch { /* private window */ }
    if (word) onWord(o.size); else onPdf({ size: o.size, list, w, h })
  }
  const locked = !user.pro && (word || scheme)
  return (
    <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <form className="dialog take-box" role="dialog" aria-modal="true" aria-label="Download" ref={box} onSubmit={go}>
        <button type="button" className="shut" onClick={close} aria-label={tr('වහන්න')}>✕</button>
        <h2>{scheme ? 'Marking scheme' : 'Paper'} download</h2>
        <div className="take-kind">{[['pdf', 'PDF / Print'], ['word', 'Word']].map(([k, n]) => <button type="button" key={k} aria-pressed={o.kind === k} onClick={() => setO({ ...o, kind: k })}>{n}{k === 'word' && !user.pro && <span className="pro-tag">Pro</span>}</button>)}</div>
        <label>{tr('කොළයේ ප්‍රමාණය')}<select value={o.size} onChange={(e) => setO({ ...o, size: e.target.value })}><SizeOptions /></select></label>
        {!word && <>
          <div className="take-layout" role="group" aria-label={tr('කොළේ පැත්තක පිටු')}>{[['one', tr('පිටු 1'), tr('සාමාන්‍ය විදිහ')], ['two', tr('පිටු 2'), tr('කොළ ඉතුරු වෙනවා')], ['booklet', tr('පොතක් වගේ'), tr('මැදින් නවන්න')]].map(([k, n, why]) => <button type="button" key={k} aria-pressed={o.layout === k} onClick={() => setO({ ...o, layout: k })}><i className={'take-shot ' + k} aria-hidden="true">{(k === 'one' ? [1] : k === 'two' ? [1, 2] : [4, 1]).map((x) => <span key={x}>{x}</span>)}</i><b>{n}</b><small>{why}</small></button>)}</div>
          <label>{tr('පිටු')}<input value={o.pages} inputMode="text" placeholder={tr('ඔක්කොම (1 – {0}). උදා: 1-3, 5', count)} onChange={(e) => setO({ ...o, pages: e.target.value })} /></label>
          <p className="take-sum" role="status">{!list.length ? tr('ඒ අංකයේ පිටු නැහැ.') : o.layout === 'booklet' ? tr('{0} කොළ {1}යි. දෙපැත්තේම print කරන්න ("Flip on short edge"), මැදින් නවන්න.', o.size, Math.ceil(list.length / 2)) : tr('{0} පැති {1}ක් print වෙනවා.', o.size, list.length)}</p>
          <p className="note">{tr('Print window එකේ "Save as PDF" හෝ printer එක තෝරන්න. Paper size එකත් {0} ද කියලා බලන්න.', o.size)}</p>
        </>}
        {word && <p className="note">{tr('Word file එකේ අකුරු ලොකුකම එහෙමමයි. පොඩි කොළයකට පිටු ගණන වැඩි වෙන්න පුළුවන්.')}</p>}
        {locked && <p className="note">{word ? tr('Word download එක Pro plan එකට අයිති දෙයක්.') : tr('Marking scheme download එක Pro plan එකට අයිති දෙයක්.')}</p>}
        {!user.pro && !locked && <p className="note">{tr('මේ මාසයේ නොමිලේ downloads:')} {user.used} / {user.freeLimit}</p>}
        <button className="gold" disabled={busy || locked || (!word && !list.length)}>{word ? tr('Word file එක ගන්න') : tr('PDF / Print එක ගන්න')}</button>
      </form>
    </div>
  )
}

// The pages on the screen, copied on to sheets of the chosen size and sent to the print window.
export function Sheets({ job, done }) {
  const root = useRef(null)
  useEffect(() => {
    const from = document.querySelector('.paper-zoom .paper-pages')
    const pages = [...from.querySelectorAll('.a4')]
    const half = job.w / (job.list[0].length || 1)
    job.list.forEach((side) => {
      const sheet = document.createElement('div')
      sheet.className = 'sheet'
      // A hair shorter than the paper, or a blank page follows each one.
      sheet.style.cssText = `width:${job.w}mm;height:${job.h - 0.4}mm`
      side.forEach((n, i) => {
        if (!n || !pages[n - 1]) return
        const { s, x, y } = fitIn(794, 1123, half * PX, (job.h - 0.4) * PX)
        const slot = from.cloneNode(false)
        slot.style.transform = `translate(${(half * i * PX + x).toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(5)})`
        const page = pages[n - 1].cloneNode(true)
        page.querySelectorAll('.p-grip, .p-room-grip').forEach((e) => e.remove())
        page.querySelectorAll('.on, .active, .live').forEach((e) => e.classList.remove('on', 'active', 'live'))
        slot.append(page); sheet.append(slot)
      })
      root.current.append(sheet)
    })
    document.body.classList.add('printing-design')
    window.addEventListener('afterprint', done)
    let gone = false
    Promise.all([...root.current.querySelectorAll('img')].map((i) => i.decode().catch(() => {}))).then(() => { if (!gone) window.print() })
    return () => { gone = true; document.body.classList.remove('printing-design'); window.removeEventListener('afterprint', done) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return createPortal(<div className="print-pages print-sheets"><style>{`@page { size: ${job.w}mm ${job.h}mm; margin: 0; }`}</style><div ref={root} /></div>, document.body)
}
