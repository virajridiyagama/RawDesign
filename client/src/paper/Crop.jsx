// Drag a box over a scanned page to keep only that part.
import { useRef, useState } from 'react'
import { tr } from '../i18n.js'

export default function Crop({ url, close, onDone }) {
  const [box, setBox] = useState(null)
  const from = useRef(null)
  const at = (e) => { const r = e.currentTarget.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))] }
  const move = (e) => {
    if (!from.current) return
    const [x, y] = at(e); const [a, b] = from.current
    setBox({ x: Math.min(a, x), y: Math.min(b, y), w: Math.abs(x - a), h: Math.abs(y - b) })
  }
  const pct = (v) => v * 100 + '%'
  return (
    <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="dialog big" role="dialog" aria-modal="true" aria-label={tr('ඕන කොටස කපාගන්න')}>
        <button type="button" className="shut" onClick={close} aria-label={tr('වහන්න')}>✕</button>
        <h2>{tr('ඕන කොටස කපාගන්න')}</h2>
        <p className="note">{tr('පින්තූරය උඩ ඇදලා කොටුවක් හදන්න.')}</p>
        <div className="crop-area" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = at(e); setBox(null) }} onPointerMove={move} onPointerUp={() => { from.current = null }}>
          <img src={url} alt="" draggable={false} />
          {box && <i style={{ left: pct(box.x), top: pct(box.y), width: pct(box.w), height: pct(box.h) }} />}
        </div>
        <button className="gold" disabled={!box || box.w < 0.03 || box.h < 0.03} onClick={() => onDone(box)}>{tr('කපන්න')}</button>
      </div>
    </div>
  )
}
