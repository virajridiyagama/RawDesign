import { useEffect, useMemo, useRef, useState } from 'react'
import { tr } from '../i18n.js'
import { ColorBtn, ProBadge } from './Panels.jsx'
import { ADJUST, LOOKS, PLAIN, autoFix, canvasOf, heal, processed, wand } from './photo.js'
import { loadImage } from './render.js'
import { Ico } from './shapes.jsx'

const EDGES = { none: tr('නැත'), left: tr('වම'), right: tr('දකුණ'), top: tr('උඩ'), bottom: tr('යට'), round: tr('වටේම') }
const SHADOWS = { none: tr('නැත'), soft: tr('මෘදු'), hard: tr('තද'), glow: 'Glow' }
export const BLENDS = { '': tr('සාමාන්‍ය'), multiply: 'Multiply', screen: 'Screen', overlay: 'Overlay', 'soft-light': 'Soft light', darken: 'Darken', lighten: 'Lighten', luminosity: 'Luminosity' }

function LookThumb({ img, e, look }) {
  const ref = useRef(null)
  useEffect(() => {
    const small = processed(img, { crop: e.crop }, 160) // one small copy shared by every look
    const c = ref.current; const ctx = c.getContext('2d')
    const done = processed(small, { look }, 160)
    const s = Math.max(c.width / done.width, c.height / done.height)
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.drawImage(done, (c.width - done.width * s) / 2, (c.height - done.height * s) / 2, done.width * s, done.height * s)
  }, [img, e.crop, look])
  return <canvas ref={ref} width="92" height="92" aria-hidden="true" />
}

export function ShadowFields({ e, onSet, extra }) {
  return (
    <>
      <div className="seg">{Object.entries(SHADOWS).map(([k, n]) => <button key={k} aria-pressed={(e.sh || 'none') === k} onClick={() => onSet({ sh: k, ...(k === 'glow' && (!e.shColor || e.shColor.length > 7) && { shColor: '#ffd84d' }) }, 'sh')}>{n}</button>)}</div>
      {e.sh && e.sh !== 'none' && <>
        <div className="row"><span className="grow">{tr('පාට')}</span><ColorBtn label={tr('සෙවණැල්ලේ පාට')} value={(e.shColor || '#000000').slice(0, 7)} extra={extra} onChange={(c) => onSet({ shColor: c + (e.sh === 'soft' ? '8c' : '') }, 'shColor')} /></div>
        {e.sh !== 'hard' && <label>{tr('මෘදු ගතිය')}<input type="range" min="0" max="100" value={e.shSize ?? 40} onChange={(x) => onSet({ shSize: Number(x.target.value) })} /></label>}
        {e.sh !== 'glow' && <label>{tr('දුර')}<input type="range" min="0" max="100" value={e.shDist ?? 30} onChange={(x) => onSet({ shDist: Number(x.target.value) })} /></label>}
      </>}
    </>
  )
}

export function PhotoPanel({ e, url, onSet, onCrop, onErase, onReplace, onCut, busy, palette }) {
  const [img, setImg] = useState(null)
  useEffect(() => { let live = true; setImg(null); loadImage(url).then((i) => live && setImg(i), () => {}); return () => { live = false } }, [url])
  const reset = { ...PLAIN, look: 'none', lookAmt: 100, sh: 'none', outline: 0, soft: 'none' }
  return (
    <div className="photo-panel">
      <div className="photo-actions">
        <button onClick={onCrop}><Ico name="crop" />{tr('කපන්න')}</button>
        <button onClick={onErase}><Ico name="eraser" />{tr('මකන්න / හදන්න')}</button>
        <button onClick={onReplace}><Ico name="image" />{tr('මාරු කරන්න')}</button>
      </div>
      <button className="primary wide-btn" disabled={!img} onClick={() => onSet(autoFix(img, e.crop), 'auto')}><Ico name="spark" size={17} /> {tr('ඉබේම ලස්සන කරන්න')}</button>
      <button className="wide-btn" disabled={busy} onClick={onCut}>{tr('Background අයින් කරන්න')} <ProBadge /></button>

      <h3>Filters</h3>
      <div className="looks">{Object.entries(LOOKS).map(([k, [name]]) => <button key={k} aria-pressed={(e.look || 'none') === k} onClick={() => onSet({ look: k, lookAmt: 100 }, 'look')}>{img ? <LookThumb img={img} e={e} look={k} /> : <i />}<span>{name}</span></button>)}</div>
      {e.look && e.look !== 'none' && <label>{tr('Filter එකේ තද ගතිය')} {e.lookAmt ?? 100}%<input type="range" min="0" max="100" value={e.lookAmt ?? 100} onChange={(x) => onSet({ lookAmt: Number(x.target.value) })} /></label>}

      <h3>{tr('සියුම්ව හදන්න')}</h3>
      {ADJUST.map(([k, n, a, b, plain]) => <label key={k}><span className="row"><span className="grow">{n}</span><small>{Math.round((e[k] ?? plain) - plain)}</small></span><input type="range" min={a} max={b} value={e[k] ?? plain} onChange={(x) => onSet({ [k]: Number(x.target.value) })} onDoubleClick={() => onSet({ [k]: plain })} /></label>)}

      <h3>{tr('සෙවණැල්ල සහ glow')}</h3>
      <ShadowFields e={e} onSet={onSet} extra={palette} />
      <h3>{tr('Sticker දාරය')}</h3>
      <label>{tr('දාරය')}<input type="range" min="0" max="100" value={e.outline || 0} onChange={(x) => onSet({ outline: Number(x.target.value) })} /></label>
      {e.outline > 0 && <div className="row"><span className="grow">{tr('දාරයේ පාට')}</span><ColorBtn label={tr('දාරයේ පාට')} value={e.outColor || '#ffffff'} extra={palette} onChange={(outColor) => onSet({ outColor })} /></div>}
      <h3>{tr('දාරය මැකිලා යන්න')}</h3>
      <div className="seg">{Object.entries(EDGES).map(([k, n]) => <button key={k} aria-pressed={(e.soft || 'none') === k} onClick={() => onSet({ soft: k }, 'soft')}>{n}</button>)}</div>
      {e.soft && e.soft !== 'none' && <label>{tr('ප්‍රමාණය')}<input type="range" min="5" max="100" value={e.softAmt ?? 50} onChange={(x) => onSet({ softAmt: Number(x.target.value) })} /></label>}
      <button className="wide-btn" onClick={() => onSet(reset, 'reset')}>{tr('මුල් තත්ත්වයට')}</button>
    </div>
  )
}

// Follows one pointer from press to release.
function follow(ev, onMove, onEnd) {
  const id = ev.pointerId
  const move = (e) => e.pointerId === id && onMove(e)
  const end = (e) => { if (e.pointerId !== id) return; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); onEnd?.(e) }
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end)
}
const Shell = ({ title, close, children }) => {
  const box = useRef(null)
  useEffect(() => { box.current.focus() }, [])
  return (
    <div className="veil photo-veil" onPointerDown={(e) => e.stopPropagation()}>
      <section className="dialog photo-dialog" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box} onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Escape') close() }}>
        <button className="shut" onClick={close} aria-label={tr('වහන්න')}>✕</button><h2>{title}</h2>{children}
      </section>
    </div>
  )
}

const RATIOS = [['', tr('නිදහසේ')], [1, '1 : 1'], [4 / 3, '4 : 3'], [3 / 4, '3 : 4'], [16 / 9, '16 : 9'], [9 / 16, '9 : 16']]
export function CropDialog({ url, start, onDone, close }) {
  const [img, setImg] = useState(null)
  const [r, setR] = useState(start || { x: 0, y: 0, w: 1, h: 1 })
  const [ratio, setRatio] = useState('')
  const area = useRef(null)
  useEffect(() => { loadImage(url).then(setImg, close) }, [url]) // eslint-disable-line
  if (!img) return null
  const scale = Math.min(Math.min(680, window.innerWidth - 80) / img.width, Math.min(480, window.innerHeight - 270) / img.height)
  const W = img.width * scale; const H = img.height * scale
  const choose = (v) => {
    setRatio(v)
    if (!v) return
    const k = (v * img.height) / img.width // wanted width : height, in fractions of the picture
    let w = r.w; let h = w / k
    if (h > 1) { h = 1; w = k }
    if (w > 1) { w = 1; h = 1 / k }
    const x = Math.min(1 - w, Math.max(0, r.x + (r.w - w) / 2)); const y = Math.min(1 - h, Math.max(0, r.y + (r.h - h) / 2))
    setR({ x, y, w, h })
  }
  const drag = (ev, hx, hy) => {
    ev.preventDefault(); ev.stopPropagation()
    const from = [ev.clientX, ev.clientY]; const o = r; const min = 0.04
    const k = ratio && (ratio * img.height) / img.width
    follow(ev, (e) => {
      const dx = (e.clientX - from[0]) / W; const dy = (e.clientY - from[1]) / H
      if (!hx && !hy) return setR({ ...o, x: Math.min(1 - o.w, Math.max(0, o.x + dx)), y: Math.min(1 - o.h, Math.max(0, o.y + dy)) })
      let x0 = o.x; let y0 = o.y; let x1 = o.x + o.w; let y1 = o.y + o.h
      if (hx < 0) x0 = Math.min(x1 - min, Math.max(0, x0 + dx)); if (hx > 0) x1 = Math.max(x0 + min, Math.min(1, x1 + dx))
      if (hy < 0) y0 = Math.min(y1 - min, Math.max(0, y0 + dy)); if (hy > 0) y1 = Math.max(y0 + min, Math.min(1, y1 + dy))
      if (k) {
        let w = hx ? x1 - x0 : (y1 - y0) * k
        const maxW = hx < 0 ? x1 : 1 - x0; const maxH = hy < 0 ? y1 : 1 - y0
        w = Math.min(w, maxW, maxH * k); const h = w / k
        if (hx < 0) x0 = x1 - w; else x1 = x0 + w
        if (hy < 0) y0 = y1 - h; else y1 = y0 + h
      }
      setR({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 })
    })
  }
  const pct = (v) => `${v * 100}%`
  return (
    <Shell title={tr('Photo එක කපන්න')} close={close}>
      <div className="seg">{RATIOS.map(([v, n]) => <button key={n} aria-pressed={ratio === v} onClick={() => choose(v)}>{n}</button>)}</div>
      <div className="crop-area" ref={area} style={{ width: W, height: H }}>
        <img src={url} alt="" draggable={false} />
        <div className="crop-box" style={{ left: pct(r.x), top: pct(r.y), width: pct(r.w), height: pct(r.h) }} onPointerDown={(e) => drag(e, 0, 0)}>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1], ...(ratio ? [] : [[-1, 0], [1, 0], [0, -1], [0, 1]])].map(([x, y]) => <span key={`${x}${y}`} className="handle" style={{ left: `${(x + 1) * 50}%`, top: `${(y + 1) * 50}%`, cursor: x && y ? (x === y ? 'nwse-resize' : 'nesw-resize') : x ? 'ew-resize' : 'ns-resize' }} onPointerDown={(e) => drag(e, x, y)} />)}
        </div>
      </div>
      <div className="row dialog-end"><button onClick={() => { setR({ x: 0, y: 0, w: 1, h: 1 }); setRatio('') }}>{tr('මුළු photo එකම')}</button><span className="note grow">{Math.round(img.width * r.w)} × {Math.round(img.height * r.h)}</span><button className="gold" onClick={() => onDone(r.w > 0.999 && r.h > 0.999 ? null : r, (img.width * r.w) / (img.height * r.h))}>{tr('හරි')}</button></div>
    </Shell>
  )
}

const BRUSHES = [['erase', 'eraser', tr('මකන්න')], ['restore', 'pencil', tr('ආපහු ගන්න')], ['wand', 'wand', tr('එක පාට තැන් මකන්න')], ['heal', 'heal', tr('ලප අයින් කරන්න')]]
const HINTS = {
  erase: tr('අනවශ්‍ය තැන් උඩින් අඳින්න.'), restore: tr('වැරදිලා මැකුණු තැන් උඩින් අඳින්න.'),
  wand: tr('පසුබිමේ එක තැනක් ඔබන්න. ඒ පාටට සමාන, එකට ඇලිලා තියෙන තැන් මැකෙනවා.'), heal: tr('පොඩි ලපයක්, අකුරක් උඩින් අඳින්න. වටේ තියෙන පාටින් වැහෙනවා.'),
}
export function EraseDialog({ url, onDone, close }) {
  const [img, setImg] = useState(null)
  const [tool, setTool] = useState('erase')
  const [size, setSize] = useState(40)
  const [tol, setTol] = useState(32)
  const [zoom, setZoom] = useState(1)
  const [past, setPast] = useState([])
  const [spot, setSpot] = useState(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const canvas = useRef(null); const marks = useRef(null)
  useEffect(() => { loadImage(url).then(setImg, close) }, [url]) // eslint-disable-line
  const [w, h] = useMemo(() => { if (!img) return [0, 0]; const s = Math.min(1, 1600 / Math.max(img.width, img.height)); return [Math.round(img.width * s), Math.round(img.height * s)] }, [img])
  const original = useMemo(() => { if (!img) return null; const c = canvasOf(w, h); c.getContext('2d').drawImage(img, 0, 0, w, h); return c }, [img, w, h])
  useEffect(() => { if (original) canvas.current.getContext('2d', { willReadFrequently: true }).drawImage(original, 0, 0) }, [original])
  if (!img) return null
  const fit = Math.min(Math.min(680, window.innerWidth - 80) / w, Math.min(430, window.innerHeight - 330) / h)
  const k = fit * zoom
  const brush = (size / 100) * Math.max(w, h) * 0.22 + 2
  const at = (e) => { const r = canvas.current.getBoundingClientRect(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k] }
  const down = (ev) => {
    if (ev.button || busy) return
    ev.preventDefault(); setNote('')
    const ctx = canvas.current.getContext('2d', { willReadFrequently: true })
    const before = ctx.getImageData(0, 0, w, h)
    const keep = () => setPast((p) => [...p.slice(-9), before])
    let last = at(ev)
    if (tool === 'wand') {
      const [x, y] = last
      if (x < 0 || y < 0 || x >= w || y >= h) return
      const px = ctx.getImageData(0, 0, w, h)
      if (wand(px, x, y, tol)) { ctx.putImageData(px, 0, 0); keep() }
      return
    }
    const over = marks.current.getContext('2d')
    const c = tool === 'heal' ? over : ctx
    c.save()
    c.lineCap = c.lineJoin = 'round'; c.lineWidth = brush
    if (tool === 'erase') { c.globalCompositeOperation = 'destination-out'; c.shadowColor = '#000'; c.shadowBlur = brush * 0.12; c.strokeStyle = '#000' }
    if (tool === 'restore') { c.lineWidth = brush * 1.25 } // also reaches the soft edge the eraser left
    if (tool === 'restore') c.strokeStyle = c.createPattern(original, 'no-repeat')
    if (tool === 'heal') c.strokeStyle = '#ff2d6f'
    const line = (to) => { c.beginPath(); c.moveTo(...last); c.lineTo(to[0] + 0.01, to[1]); c.stroke(); last = to }
    line(last)
    follow(ev, (e) => line(at(e)), () => {
      c.restore()
      if (tool !== 'heal') return keep()
      setBusy(true)
      setTimeout(() => {
        const m = over.getImageData(0, 0, w, h).data; const mask = new Uint8Array(w * h)
        for (let i = 0; i < mask.length; i++) mask[i] = m[i * 4 + 3] > 20 ? 1 : 0
        const px = ctx.getImageData(0, 0, w, h)
        if (heal(px, mask)) { ctx.putImageData(px, 0, 0); keep() } else setNote(tr('පොඩි තැනක් විතරක් තෝරන්න.'))
        over.clearRect(0, 0, w, h); setBusy(false)
      }, 20)
    })
  }
  const undo = () => { const b = past.at(-1); if (!b) return; canvas.current.getContext('2d').putImageData(b, 0, 0); setPast(past.slice(0, -1)) }
  return (
    <Shell title={tr('මකන්න / හදන්න')} close={close}>
      <div className="seg">{BRUSHES.map(([t, icon, n]) => <button key={t} aria-pressed={tool === t} onClick={() => setTool(t)}><Ico name={icon} size={16} /> {n}</button>)}</div>
      <p className="note" role="status">{note || HINTS[tool]}</p>
      <div className="row erase-options">
        {tool === 'wand' ? <label>{tr('පාට පරාසය')}<input type="range" min="5" max="110" value={tol} onChange={(e) => setTol(Number(e.target.value))} /></label> : <label>{tr('පින්සලේ ලොකුකම')}<input type="range" min="1" max="100" value={size} onChange={(e) => setSize(Number(e.target.value))} /></label>}
        <label>{tr('ළං කරන්න')}<input type="range" min="1" max="5" step="0.25" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /></label>
        <button onClick={undo} disabled={!past.length}>↶ Undo</button>
      </div>
      <div className="erase-scroll" aria-busy={busy}>
        <div className="erase-area" style={{ width: w * k, height: h * k, cursor: tool === 'wand' ? 'crosshair' : 'none' }} onPointerDown={down} onPointerMove={(e) => setSpot(at(e))} onPointerLeave={() => setSpot(null)}>
          <canvas ref={canvas} width={w} height={h} /><canvas ref={marks} width={w} height={h} className="marks" />
          {spot && tool !== 'wand' && <i className="brush" style={{ left: spot[0] * k, top: spot[1] * k, width: brush * k, height: brush * k }} />}
        </div>
      </div>
      <div className="row dialog-end"><span className="grow" /><button onClick={close}>{tr('එපා')}</button><button className="gold" disabled={!past.length || busy} onClick={() => onDone(canvas.current.toDataURL('image/webp', 0.92))}>{tr('හරි')}</button></div>
    </Shell>
  )
}

export function DrawPanel({ pen, setPen, palette }) {
  const kinds = [['pen', 'pencil', tr('පෑන'), { width: 0.8, opacity: 100 }], ['marker', 'pencil', 'Marker', { width: 2, opacity: 100 }], ['high', 'highlighter', 'Highlighter', { width: 4, opacity: 45 }]]
  return (
    <>
      <p className="note">{tr('පිටුව උඩ අඳින්න. හැම ඉරක්ම වෙනම වෙනස් කරන්න, මකන්න පුළුවන්.')}</p>
      <div className="seg">{kinds.map(([k, icon, n, o]) => <button key={k} aria-pressed={pen.kind === k} onClick={() => setPen({ ...pen, kind: k, ...o, ...(k === 'high' && { color: '#ffd84d' }) })}><Ico name={icon} size={16} /> {n}</button>)}</div>
      <div className="row"><span className="grow">{tr('පාට')}</span><ColorBtn label={tr('පාට')} value={pen.color} extra={palette} onChange={(color) => setPen({ ...pen, color })} /></div>
      <label>{tr('ඝනකම')}<input type="range" min="0.2" max="8" step="0.1" value={pen.width} onChange={(e) => setPen({ ...pen, width: Number(e.target.value) })} /></label>
    </>
  )
}
