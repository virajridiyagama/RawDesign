import { createContext, useContext, Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DECOR } from './decor.js'
import { FONTS, WORDS, codeBoxes, questionLabel, sectionLabel, wordList, hasParts, lineCount, normalizePaper, optionColumns, partLabel, shuffledAnswers, startNumbers, statementLabel, subLabel } from '../../../shared/paper.js'
import { parseRich } from '../../../shared/rich.js'
import { KEYS, PAIR_HEAD, itemLabel, responseLabel } from '../../../shared/paper.js'
import { gradeLabel, schemePaper, schemeRows } from '../../../shared/paper.js'
import { TERM, coverParts, eitherLine, fillHead } from '../../../shared/paper.js'
import { PERIODS, SERIES } from '../../../shared/periodic.js'

const Nodes = ({ of }) => of.map((n, i) => {
  if (n.t === 'text') return n.b ? <b key={i}>{n.v}</b> : n.i ? <i key={i} className={/f$/.test(n.v) ? 'm-f' : undefined}>{n.v}</i> : <Fragment key={i}>{n.v}</Fragment>
  if (n.t === 'sup') return <sup key={i}><Nodes of={n.c} /></sup>
  if (n.t === 'sub') return <sub key={i}><Nodes of={n.c} /></sub>
  if (n.t === 'sqrt') return <span key={i} className="m-root"><svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-label="√"><path d="M0 12l2.500-1.500L6 19 10 .6" /></svg><span><Nodes of={n.c} /></span></span>
  if (n.t === 'arrow') return <span key={i} className="m-arrow"><span><Nodes of={n.a} />{'\u00a0'}</span><i /><span><Nodes of={n.b} />{'\u00a0'}</span></span>
  if (n.t === 'ring') return <span key={i} className="m-ring">{n.a.length > 0 && <><span><Nodes of={n.a} /></span><i /></>}<svg viewBox="0 0 24 26" aria-label="benzene"><path d="M12 1l10.4 6v12L12 25 1.600 19V7zM12 4.500L4.600 8.800M19.400 8.800v8.400M4.600 17.200L12 21.500" /></svg>{n.b.length > 0 && <><i /><span><Nodes of={n.b} /></span></>}</span>
  return <span key={i} className="m-frac"><span><Nodes of={n.a} /></span><span><Nodes of={n.b} /></span></span>
})
export const Rich = ({ children }) => <Nodes of={parseRich(children)} />

// A4 at 96 dpi.
const W = 794
const H = 1123
const TOP = 62
const BOTTOM = 60
const GAP = 26
const COLUMN = 54 // "Do not write in this column"
// Room under a part of a question: dotted lines, or a place to draw a graph.
const room = (p) => {
  const n = lineCount(p.lines) || 8
  if (p.fill === 'graph') return <div className="p-graph" style={{ height: Math.max(2, Math.round((n * 27) / 50)) * 50 + 1 }} />
  if (p.fill === 'axes') return <div className="p-axes" style={{ height: n * 27 }} />
  return p.fill === 'box' ? <div className="p-draw" style={{ height: n * 27 }} /> : lines(p.lines)
}
// Sections whose answers are written on the paper and marked beside it.
const onSheet = (set) => (s) => s.type === 'structured' || (set.style === 'adv' && s.type === 'short')
const lines = (n) => Array.from({ length: lineCount(n) }, (_, i) => <div className="p-line" key={i} />)

const Periodic = () => (
  <div className="p-periodic">{[PERIODS, SERIES].map((grid, g) => <div key={g}>{grid.flatMap((r, y) => r.map((e, x) => (e ? <span key={y + '-' + x} style={{ gridColumn: x + 1, gridRow: y + 1 }}><small>{e[0]}</small><b>{e[1]}</b></span> : null)))}</div>)}</div>
)
const Star = () => <svg className="p-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.500 7L12 17.700 5.700 21.200l1.500-7L2 9.400l7-.8z" /></svg>

// Room for the student to write, draw or shade. Returned in slices so it can run over a page break.
function spaceRows({ kind, n }, five) {
  if (kind === 'box') return [<div className="p-draw" style={{ height: Math.min(n, 30) * 30 }} />]
  if (kind === 'omr') return [<div className="p-omr">{Array.from({ length: n }, (_, i) => <div key={i}><b>{i + 1}</b>{Array.from({ length: five ? 5 : 4 }, (_, k) => <span key={k}>{k + 1}</span>)}</div>)}</div>]
  if (kind === 'squares') return Array.from({ length: n }, (_, i) => <div className="p-squares" key={i}>{Array.from({ length: 24 }, (_, k) => <i key={k} />)}</div>)
  return Array.from({ length: n }, (_, i) => (kind === 'dots' ? <div className="p-line" /> : <div className={'p-' + kind} key={i} />))
}

// Set by the editor, so that things on the page can be pressed, dragged and pulled to size.
const PageEdit = createContext(null)
const SIDES = { left: { marginLeft: 0 }, right: { marginRight: 0 } }
const clamp = (v, low, high) => Math.min(high, Math.max(low, Number(v) || 0))

// Calls move(dx, dy), in page pixels, while the pointer is held down and pulled.
function follow(ev, move, slack = 4, started) {
  const block = ev.currentTarget.closest('.p-block')
  const page = ev.currentTarget.closest('.a4')
  const scale = page.getBoundingClientRect().width / W
  const start = { x: ev.clientX, y: ev.clientY }
  let moved = false
  // The part must not be carried off while something inside it is being placed.
  if (block) block.draggable = false
  const go = (e) => {
    if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < slack) return
    if (!moved) started?.()
    moved = true
    move((e.clientX - start.x) / scale, (e.clientY - start.y) / scale, scale)
  }
  // Letting go after a drag must not also count as a press on whatever is now underneath.
  const swallow = (e) => e.stopPropagation()
  const up = () => { if (moved) { window.addEventListener('click', swallow, true); setTimeout(() => window.removeEventListener('click', swallow, true)) } if (block) block.draggable = true; window.removeEventListener('pointermove', go); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  window.addEventListener('pointermove', go); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
}

// A question, its answers or a sub-part, which can be dragged away from where it would normally sit.
// pos = { x, y }: x is pushed across, y is the room left above it.
function Move({ of, what, pos, children }) {
  const edit = useContext(PageEdit)
  const key = of + '#' + what
  const x = clamp(pos?.x, -20, 500)
  const y = clamp(pos?.y, 0, 700)
  const on = edit && edit.selected === key
  const wide = pos?.w ? clamp(pos.w, 60, 760) : 0
  const pull = (ev) => {
    if (ev.button) return
    ev.preventDefault(); ev.stopPropagation()
    const was = ev.currentTarget.parentElement.getBoundingClientRect().width
    const undo = key + Date.now()
    follow(ev, (dx, dy, scale) => edit.change(of, (n) => ({ ...n, [what]: { ...n[what], w: Math.round(clamp(was / scale + dx, 60, 760)) } }), undo), 0)
  }
  const down = (ev) => {
    if (ev.button) return
    ev.stopPropagation()
    // A finger scrolls the page unless the thing was tapped first.
    if (ev.pointerType === 'touch' && !on) return
    const undo = key + Date.now()
    follow(ev, (dx, dy) => edit.change(of, (n) => ({ ...n, [what]: { ...n[what], x: Math.round(clamp(x + dx, -20, 500)), y: Math.round(clamp(y + dy, 0, 700)) } }), undo), 4, () => edit.select(key))
  }
  return (
    <div className="p-mv">
      {y > 0 && <div style={{ height: y }} />}
      <div className={(edit ? 'p-grab' : '') + (on ? ' on' : '')} style={x || wide ? { marginLeft: x, ...(wide && { width: wide, maxWidth: `calc(100% - ${Math.max(0, x)}px)` }) } : undefined} onPointerDown={edit ? down : undefined} onClick={edit ? (e) => { e.stopPropagation(); edit.select(key) } : undefined}>{children}{on && <i className="p-grip e" onPointerDown={pull} />}</div>
    </div>
  )
}

// The head of a part. Pulling its sides makes the whole part narrower; pulling its top leaves room above it.
function Place({ of, box, children }) {
  const edit = useContext(PageEdit)
  const key = of + '#box'
  const on = edit && edit.selected === key
  const b = box || { x: 0, w: 100, gap: 0 }
  const pull = (ev, side) => {
    if (ev.button) return
    ev.preventDefault(); ev.stopPropagation()
    const room = ev.currentTarget.parentElement.getBoundingClientRect().width / (b.w / 100)
    const undo = key + Date.now()
    follow(ev, (dx, dy, scale) => {
      const by = ((dx * scale) / room) * 100
      const round = (v) => Math.round(v * 10) / 10
      const x = round(clamp(b.x + by, 0, b.x + b.w - 25))
      const next = side === 'gap' ? { gap: Math.round(clamp(b.gap + dy, 0, 700)) } : side === 'left' ? { x, w: round(b.x + b.w - x) } : { w: round(clamp(b.w + by, 25, 100 - b.x)) }
      edit.change(of, (n) => ({ ...n, box: { ...b, ...n.box, ...next } }), undo)
    }, 0)
  }
  return <div className={(edit ? 'p-place' : '') + (on ? ' on' : '')} onClick={edit ? (e) => { e.stopPropagation(); edit.select(key) } : undefined}>{children}{on && <><i className="p-grip w" onPointerDown={(e) => pull(e, 'left')} /><i className="p-grip e" onPointerDown={(e) => pull(e, 'right')} /><i className="p-grip n" onPointerDown={(e) => pull(e, 'gap')} /></>}</div>
}

// Room kept at the top of the first page for a heading made of boxes.
function Room({ h }) {
  const edit = useContext(PageEdit)
  const pull = (ev) => {
    if (ev.button) return
    ev.preventDefault(); ev.stopPropagation()
    const undo = 'room' + Date.now()
    follow(ev, (dx, dy) => edit.room(Math.round(clamp(h + dy, 20, 900)), undo), 0)
  }
  return <div className="p-room" style={{ height: h }}>{edit?.room && <button type="button" className="p-room-grip" onPointerDown={pull} onClick={(e) => e.stopPropagation()}>⇕ {edit.roomName}</button>}</div>
}

// A picture inside a part. img.w is its width in % of the space, img.r its width / height if it was stretched,
// img.x (% from the left) and img.y (room above) where it was dragged to.
function Pic({ assets, img, of, wide }) {
  const edit = useContext(PageEdit)
  const a = img && assets[img.asset]
  if (!a) return null
  const key = of + '#pic'
  const on = edit && of && edit.selected === key
  const change = (next, undo) => edit.change(of, (n) => ({ ...n, image: { ...n.image, ...next } }), undo)
  const rowOf = (box) => (wide ? box.closest('.p-flow') : box.parentElement).getBoundingClientRect()
  const pull = (ev, axis) => {
    if (ev.button) return
    ev.preventDefault(); ev.stopPropagation()
    const box = ev.currentTarget.parentElement
    const room = rowOf(box).width
    const was = box.getBoundingClientRect()
    const undo = of + Date.now()
    follow(ev, (dx, dy, scale) => {
      const width = Math.max(30, was.width + (axis === 'h' ? 0 : dx * scale))
      const w = Math.round(clamp((width / room) * 100, 5, wide ? 60 : 100))
      if (axis === 'w') change({ w, r: Number(clamp(((w / 100) * room) / was.height, 0.1, 20).toFixed(3)) }, undo)
      else if (axis === 'h') change({ r: Number(clamp(was.width / Math.max(20, was.height + dy * scale), 0.1, 20).toFixed(3)) }, undo)
      else change({ w }, undo)
    }, 0)
  }
  const down = (ev) => {
    if (ev.button) return
    ev.stopPropagation()
    if (ev.pointerType === 'touch' && !on) return
    const box = ev.currentTarget
    const row = rowOf(box)
    const was = box.getBoundingClientRect()
    const undo = of + Date.now()
    follow(ev, (dx, dy, scale) => {
      const y = Math.round(clamp((Number(img.y) || 0) + dy, 0, 700))
      // A picture beside its question comes under it when pulled across, and can then go anywhere along the line.
      if (wide && Math.abs(dx) < 40) return change({ y }, undo)
      const w = wide ? Math.round((was.width / row.width) * 100) : Number(img.w) || 40
      const x = Number(clamp(((was.left - row.left + dx * scale) / row.width) * 100, 0, 100 - w).toFixed(1))
      change({ x, y, w, align: '', ...(wide && { side: 'below' }) }, undo)
    }, 4, () => edit.select(key))
  }
  const placed = img.x != null && !wide
  const w = wide ? 100 : img.w || 40
  return (
    <>
      {img.y > 0 && <span style={{ display: 'block', height: clamp(img.y, 0, 700) }} />}
      <span className={'p-picw' + (edit && of ? ' live' : '') + (on ? ' on' : '')} style={{ width: w + '%', ...(placed ? { marginLeft: clamp(img.x, 0, 100 - w) + '%', marginRight: 0 } : SIDES[img.align]) }} onPointerDown={edit && of ? down : undefined} onClick={edit && of ? (e) => { e.stopPropagation(); edit.select(key) } : undefined}>
        <img className="p-pic" src={a.url} alt="" draggable={false} style={{ aspectRatio: img.r ? String(img.r) : `${a.w} / ${a.h}` }} />
        {on && <><i className="p-grip e" onPointerDown={(e) => pull(e, 'w')} /><i className="p-grip s" onPointerDown={(e) => pull(e, 'h')} /><i className="p-grip" onPointerDown={(e) => pull(e)} /></>}
      </span>
    </>
  )
}

function buildBlocks(paper) {
  const { settings: set, assets, sections } = paper
  const h = { ...paper.header, grade: gradeLabel(paper.header.grade, set.lang) }
  const w = WORDS[set.lang]
  const across = W - set.pad * 2 - (set.noWrite ? COLUMN : 0)
  const width = set.cols === 2 ? (across - GAP) / 2 : across
  const starts = startNumbers(paper)
  const out = []
  const mark = (m) => m && <span className="p-marks">({w.marks} {m})</span>
  const subject = [h.subject, h.paperNo].filter(Boolean)

  const logo = set.logo && assets[set.logo]?.url
  const centred = [h.school && <b className="p-school" key="s">{h.school}</b>, h.exam && <b key="e">{h.exam}</b>]
  const meta = [h.time && `${w.time}: ${h.time}`, h.marks && `${w.marks}: ${h.marks}`].filter(Boolean)
  const gradeSubject = [h.grade, subject.join(' ')].filter(Boolean).join(' – ')
  const two = (a, b) => <><b>{a || '\u00a0'}</b>{b && <span>{b}</span>}</>
  const numbered = (name) => [name, h.paperNo].filter(Boolean).join(' ')
  const codes = h.code.split(/[\s/,-]+/).filter(Boolean).slice(0, 4)
  const boxes = codeBoxes(h.code)
  const badge = logo && <img src={logo} alt="" />
  const right = h.part ? two(h.part) : two(h.time, h.time2)
  // A second row, for the papers whose heading says more than the subject and the time.
  const more = Boolean(h.reading || h.marks || (h.part && h.time))
  const fresh = {
    adv: <div className="p-adv">
      <small>({w.rights})</small>
      <div className="p-term-top">{badge}<div>{two(h.school, h.school2)}</div></div>
      <div className="p-term-exam"><div>{two([h.exam, !more && h.grade].filter(Boolean).join(' – '), h.exam2)}</div></div>
      <div className="p-adv-row"><div className="p-adv-box">{two(numbered(h.subject), h.subject2 && numbered(h.subject2))}</div>{boxes.length > 0 && <div className="p-code">{boxes.map((c, i) => <b key={i}>{c}</b>)}</div>}<div className={h.part ? 'p-adv-part' : 'p-adv-box'}>{right}</div></div>
      {more && <div className="p-adv-row small">{h.grade && <b className="p-adv-box">{h.grade}</b>}{h.part && h.time && <b className="p-adv-box">{h.time}</b>}{h.marks && <b className="p-adv-box">{w.marks}: {h.marks}</b>}<i />{h.reading && <div className="p-adv-read">{w.reading}<b>{h.reading}</b></div>}</div>}
    </div>,
    term: <div className="p-term">
      <div className="p-term-top">{badge}<div>{two(h.school, h.school2)}</div></div>
      <div className="p-term-exam"><div>{two(h.exam, h.exam2)}</div>{h.grade && <b className="p-term-grade">{h.grade}</b>}</div>
      <div className="p-term-row"><div>{two(numbered(h.subject), h.subject2 && numbered(h.subject2))}</div>{codes.length > 0 && <div className="p-code">{codes.map((c, i) => <b key={i}>{c}</b>)}</div>}<div>{two(h.time, h.time2)}</div></div>
      {h.reading && <div className="p-term-read">{w.reading} : <b>{h.reading}</b></div>}
    </div>,
    board: <div className="p-board">
      <small>{w.rights}</small>
      <div className="p-board-top">{badge}<div>{two(h.school, h.school2)}</div></div>
      <div className="p-board-exam">{two([h.exam, h.grade].filter(Boolean).join(' – '), h.exam2)}</div>
      <div className="p-board-row"><span>{w.index} : ..........................</span><b>{[h.subject, h.paperNo].filter(Boolean).join(' – ') || '\u00a0'}</b><span>{h.time && <b className="p-board-time">{w.time} : {h.time}</b>}</span></div>
      {h.reading && <div className="p-term-read">{w.reading} : <b>{h.reading}</b></div>}
    </div>,
    model: <div className="p-model">
      <div className="p-model-band">{badge || <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6C9.500 4.300 6 4 3 4.500v14c3-.5 6.500-.2 9 1.500 2.500-1.700 6-2 9-1.500v-14C18 4 14.500 4.300 12 6zM12 6v14" /></svg>}<div>{h.school && <span>{h.school}</span>}<b>{h.exam || '\u00a0'}</b></div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3M12 20h8" /></svg></div>
      <div className="p-model-row"><b>{[h.grade, subject.join(' ')].filter(Boolean).join(' • ') || '\u00a0'}</b><i />{h.by && <span>{w.by} : <b>{h.by}</b></span>}</div>
      {(h.time || h.marks) && <div className="p-model-time">{meta.join('   |   ')}</div>}
    </div>,
    ribbon: <div className="p-ribbon">{centred}<span className="p-band">{subject.join(' ') || '\u00a0'}</span><div className="p-meta"><span>{h.grade}</span>{meta.map((m) => <span key={m}>{m}</span>)}</div></div>,
    tab: <div className="p-tab"><span className="p-tab-name">{subject.join(' ') || '\u00a0'}</span><div className="p-tab-body">{centred}<div className="p-meta"><span>{h.grade}</span>{meta.map((m) => <span key={m}>{m}</span>)}</div></div></div>,
    side: <div className="p-side"><div className="p-side-grade"><b>{h.grade || '\u00a0'}</b>{h.code && <span>{h.code}</span>}</div><div className="p-side-mid">{centred}<b className="p-side-subject">{subject.join(' ')}</b>{meta.length > 0 && <span>{meta.join('   |   ')}</span>}</div></div>,
    note: <div className="p-note">{centred}<b className="p-mark">{subject.join(' ') || '\u00a0'}</b><div className="p-meta"><span>{h.grade}</span>{meta.map((m) => <span key={m}>{m}</span>)}</div></div>,
    badge: <div className="p-badge"><div className="p-seal"><b>{h.paperNo || h.grade || '?'}</b></div><div>{centred}<b className="p-side-subject">{gradeSubject}</b></div><div className="p-pills">{meta.map((m) => <span key={m}>{m}</span>)}</div></div>,
    wave: <div className="p-wave"><div>{centred}<b className="p-side-subject">{gradeSubject || '\u00a0'}</b>{meta.length > 0 && <span>{meta.join('   •   ')}</span>}</div><svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0h100v3C80 12 62 -1 42 5S12 10 0 6z" /></svg></div>,
  }[set.style]
  const head = fresh || (set.style === 'exam' ? (
    <div className="p-exam">
      <div className="p-exam-top">{h.school && <b className="p-school">{h.school}</b>}{h.exam && <b>{h.exam}</b>}{h.grade && <span>{h.grade}</span>}</div>
      <div className="p-exam-row"><div className="p-box subject"><b>{h.subject || '\u00a0'}</b><b>{h.paperNo}</b></div><div className="p-code">{h.code.split(/[\s/,-]+/).filter(Boolean).slice(0, 4).map((c, i) => <b key={i}>{c}</b>)}</div><div className="p-box time"><b>{h.time || '\u00a0'}</b></div></div>
    </div>
  ) : set.style === 'unit' ? (
    <div className="p-unit"><div className="p-unit-in">
      <div className="p-unit-no">{h.paperNo && <><b>{w.no}</b><b>{h.paperNo}</b></>}</div>
      <div className="p-unit-mid">{h.school && <b className="p-school">{h.school}</b>}{h.grade && <span>- {h.grade} -</span>}<b className="p-unit-subject">{h.subject || '\u00a0'}</b>{h.exam && <span className="p-pill">{h.exam}</span>}</div>
      <div className="p-unit-side">{h.marks && <div><i /><b>{w.marks} {h.marks}</b></div>}{h.time && <b>{w.time} {h.time}</b>}</div>
    </div>{set.name && <div className="p-name"><span>{w.name}:</span><i /></div>}</div>
  ) : set.style === 'grid' ? (
    <div className="p-grid">
      {h.school && <b className="p-school">{h.school}</b>}{h.exam && <b className="p-grid-exam">{h.exam}</b>}
      <div><span><small>{w.grade}</small><b>{h.grade || '\u00a0'}</b></span><span className="wide"><small>{w.subject}</small><b>{subject.join(' ') || '\u00a0'}</b></span><span><small>{w.time}</small><b>{h.time || '\u00a0'}</b></span>{h.marks && <span><small>{w.marks}</small><b>{h.marks}</b></span>}</div>
    </div>
  ) : set.style === 'kids' ? (
    <div className="p-kids"><Star /><div>{h.school && <span>{h.school}</span>}<b>{subject.join(' ') || '\u00a0'}</b><span>{[h.grade, h.exam].filter(Boolean).join('  •  ')}</span></div><Star />{(h.time || h.marks) && <small>{[h.time && `${w.time}: ${h.time}`, h.marks && `${w.marks}: ${h.marks}`].filter(Boolean).join('   ')}</small>}</div>
  ) : set.style === 'modern' ? (
    <div className="p-modern"><div>{h.school && <span>{h.school}</span>}<b>{subject.join(' ') || '\u00a0'}</b><span>{[h.grade, h.exam].filter(Boolean).join('  |  ')}</span></div><div>{h.code && <b>{h.code}</b>}{h.time && <span>{h.time}</span>}</div></div>
  ) : (
    <div className={'p-classic ' + set.style}>{h.school && <b className="p-school">{h.school}</b>}{h.exam && <b>{h.exam}</b>}<b>{[h.grade, subject.join(' ')].filter(Boolean).join(' – ')}</b>{h.time && <span className="p-time">{w.time}: {h.time}</span>}</div>
  ))
  if (set.room) out.push({ id: 'room', full: true, node: <Room h={set.room} /> })
  if (set.style !== 'none' || logo) out.push({ id: 'head', full: true, node: TERM.includes(set.style) ? head : set.style === 'none' ? <div className="p-withlogo"><img src={logo} alt="" /><div /></div> : logo ? <div className="p-withlogo"><img src={logo} alt="" /><div>{head}</div></div> : head })
  if (set.name && set.style !== 'unit') out.push({ id: 'name', full: true, node: <div className="p-name"><span>{w.name}:</span><i />{set.style !== 'board' && <><span>{w.index}:</span><i className="short" /></>}</div> })
  if (h.topic) out.push({ id: 'topic', full: true, node: <div className="p-topic"><span className="p-pill">● {h.topic}</span></div> })
  const notes = paper.instructions.filter((x) => x.trim())
  if (set.cover) out.push({ id: 'cover', full: true, node: <Cover paper={paper} notes={notes} w={w} /> })
  else if (notes.length) out.push({ id: 'notes', full: true, node: <div className="p-notes"><b>{w.instructions}</b><ul>{notes.map((n, i) => <li key={i}><Rich>{n}</Rich></li>)}</ul></div> })
  if (set.marksTable && !set.cover) {
    const nums = sections.flatMap((s, si) => s.questions.map((_, i) => questionLabel({ settings: {} }, starts[si], i, s).replace('.', ''))).slice(0, 60)
    out.push({ id: 'marks', full: true, node: <div className="p-marks-table">{[...nums, w.total].map((n, i) => <div key={i}><b>{n}</b><span /></div>)}</div> })
  }

  sections.forEach((s, si) => {
    const titled = s.type !== 'free' || s.title?.trim()
    const begin = out.length
    const inside = width * ((s.box?.w || 100) / 100)
    // The first thing of a part carries the handles for all of it.
    const settle = () => {
      const own = out.slice(begin)
      const head = own[0]; const grip = titled || onEmpty(s) ? head : own.find((b) => b !== head && b.id !== s.id + 'image')
      if (s.box) own.forEach((b) => { b.box = s.box })
      if (grip) grip.node = <Place of={s.id} box={s.box}>{grip.node}</Place>
    }
    out.push({ id: s.id, section: s.id, gap: s.box?.gap, keep: true, newPage: Boolean(s.newPage) || (set.cover && !si), node: titled ? <div className={'p-heading' + (hasParts(s.type) ? ' written' : '')}><b>{sectionLabel(paper, si)} <Rich>{s.title}</Rich> {!set.unit && mark(s.marks)}</b></div> : <div className={onEmpty(s) ? 'p-blank' : ''} /> })
    const extra = (key, node, keep) => out.push({ id: s.id + key, section: s.id, keep, node })
    if (s.passage?.trim()) {
      if (s.verse) extra('passage', <div className="p-verse">{s.passage.split(/\n\s*\n/).map((v, i) => <div key={i}><Rich>{v}</Rich></div>)}</div>)
      else s.passage.split('\n').forEach((v, i) => v.trim() && extra('passage' + i, <p className={'p-passage' + (/^[(\d]/.test(v) ? ' list' : '')}><Rich>{v}</Rich></p>))
    }
    const words = wordList(s.words)
    if (words.length) extra('words', <div className="p-words" style={{ gridTemplateColumns: `repeat(${Math.min(words.length, set.cols === 2 ? 3 : words.length > 9 ? 5 : words.length < 5 ? words.length : 3)}, auto)` }}>{words.map((x, i) => <span key={i}><Rich>{x}</Rich></span>)}{Array.from({ length: words.length > 9 || (words.length > 4 && set.cols === 1) || set.cols === 2 ? (n => (n - (words.length % n)) % n)(set.cols === 2 ? Math.min(3, words.length) : words.length > 9 ? 5 : 3) : 0 }, (_, i) => <span key={'e' + i} />)}</div>)
    if (s.image) extra('image', <Pic assets={assets} img={s.image} of={s.id} />)
    if (s.table?.head.length) extra('table', <table className="p-table"><thead><tr>{s.table.head.map((x, i) => <th key={i}><Rich>{x}</Rich></th>)}</tr></thead><tbody>{Array.from({ length: s.table.rows }, (_, r) => <tr key={r}>{s.table.head.map((_, i) => <td key={i}><Rich>{s.table.cells[r]?.[i] || ''}</Rich></td>)}</tr>)}</tbody></table>)
    if (s.periodic) extra('periodic', <Periodic />)
    if (KEYS[s.type]) {
      const [first, ...rest] = KEYS[s.type][set.lang]
      extra('key', <table className={'p-table p-keys ' + s.type}><thead><tr>{first.map((x, i) => <th key={i}>{x}</th>)}</tr></thead><tbody>{rest.map((r, k) => <tr key={k}>{r.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table>, true)
    }
    const finish = () => {
      settle()
      if (s.space) spaceRows(s.space, set.style === 'exam' || TERM.includes(set.style)).forEach((node, i) => extra('space' + i, node))
      if (set.unit && s.marks) extra('marks', <div className="p-end">({s.marks})</div>)
    }
    if (s.type === 'match') {
      const a = shuffledAnswers(s.questions)
      s.questions.forEach((q, i) => out.push({ id: s.id + q.id, section: s.id, q: q.id, newPage: Boolean(q.newPage), node: <div className="p-match"><span>{questionLabel(paper, starts[si], i, s)} <Rich>{q.text}</Rich>{q.image && <Pic assets={assets} img={q.image} of={s.id + '/' + q.id} />}</span><span>•</span><span>•</span><span><Rich>{a[i]}</Rich></span></div> }))
      finish()
      return
    }
    if (s.type === 'pair') {
      extra('pairhead', <div className="p-pair head"><b /><b>{PAIR_HEAD[set.lang][0]}</b><b>{PAIR_HEAD[set.lang][1]}</b></div>, true)
      s.questions.forEach((q, i) => out.push({ id: s.id + q.id, section: s.id, q: q.id, newPage: Boolean(q.newPage), node: <div className="p-pair"><b>{questionLabel(paper, starts[si], i, s)}</b><span><Rich>{q.text}</Rich><Pic assets={assets} img={q.image} of={s.id + '/' + q.id} /></span><span><Rich>{q.answer}</Rich></span></div> }))
      finish()
      return
    }
    s.questions.forEach((q, i) => {
      const beside = q.image && q.image.side !== 'below' && set.cols === 1 && assets[q.image.asset]
      const share = beside ? Math.min(60, q.image.w || 40) : 0
      const said = s.type === 'multi' ? [] : (q.statements || []).filter((x) => String(x).trim())
      const chars = ((Math.min(inside, q.tp?.w || inside, q.ap?.w ? q.ap.w + 30 : inside) - 30) * (1 - share / 100)) / (set.size * 0.66)
      const parts = hasParts(s.type) ? q.parts : []
      const at = s.id + '/' + q.id
      const either = eitherLine(paper, starts[si], i, s)
      if (either) out.push({ id: s.id + q.id + 'either', section: s.id, q: q.id, keep: true, newPage: Boolean(q.newPage), node: <div className="p-either">{either}</div> })
      out.push({ id: s.id + q.id, section: s.id, q: q.id, keep: parts.length > 0, newPage: Boolean(q.newPage) && !either, node: (
        <Move of={at} what="tp" pos={q.tp}><div className="p-q"><b className={'p-num' + (s.questions.some((x) => x.or) ? ' wide' : set.numbers === 'round' ? ' round' : '')}>{questionLabel(paper, starts[si], i, s)}</b>
          <div className="p-body">
            <div className="p-flow">
              <div className="grow">
                <div className={'p-text' + (s.inline || q.choices ? ' p-inline' : '')}><span><Rich>{q.text}</Rich></span>{s.type === 'short' && s.inline && <i className="p-fill" />}{q.choices && <span className="p-choices">( <Rich>{q.choices}</Rich> )</span>}{s.type === 'tf' && <span className="p-tf">(..........)</span>} {mark(q.marks)}</div>
                {q.image && !beside && <Pic assets={assets} img={q.image} of={s.id + '/' + q.id} />}
                {(s.type === 'mcq' || s.type === 'multi') && <Move of={at} what="ap" pos={q.ap}>
                {said.length > 0 && <div className="p-said">{said.map((x, k) => <div key={k}><span>{statementLabel(k)}</span><span><Rich>{x}</Rich></span></div>)}<p>{w.among}</p></div>}
                {s.type === 'mcq' && <div className="p-options" style={{ gridTemplateColumns: `repeat(${optionColumns(q, chars)}, minmax(0, 1fr))` }}>{q.options.map((o, k) => <div key={k}><span>({k + 1})</span><span className="grow"><Rich>{o}</Rich>{q.optionImages?.[k] && <Pic assets={assets} img={{ asset: q.optionImages[k], w: 90 }} />}</span></div>)}</div>}
                {s.type === 'multi' && <div className="p-responses">{q.statements.map((x, k) => <div key={k}><i>{responseLabel(k)}</i><span><Rich>{x}</Rich></span></div>)}</div>}
                </Move>}
                {s.type === 'short' && !s.inline && lines(q.lines ?? 1)}
              </div>
              {beside && <div style={{ flex: `0 0 ${share}%` }}><Pic assets={assets} img={q.image} of={s.id + '/' + q.id} wide /></div>}
            </div>
          </div>
        </div></Move>
      ) })
      parts.forEach((p, k) => {
        out.push({ id: s.id + q.id + p.id, section: s.id, q: q.id, node: <Move of={[s.id, q.id, p.id].join('/')} what="tp" pos={p.tp}><div className="p-part"><i>{partLabel(k)}</i><div className="grow"><div className="p-text"><Rich>{p.text}</Rich> {mark(p.marks)}</div><Pic assets={assets} img={p.image} of={[s.id, q.id, p.id].join('/')} />{room(p)}</div></div></Move> })
        p.subs.forEach((x, m) => out.push({ id: s.id + q.id + p.id + x.id, section: s.id, q: q.id, node: <Move of={[s.id, q.id, p.id, x.id].join('/')} what="tp" pos={x.tp}><div className="p-part sub"><span>{subLabel(m)}</span><div className="grow"><div className="p-text"><Rich>{x.text}</Rich> {mark(x.marks)}</div><Pic assets={assets} img={x.image} of={[s.id, q.id, p.id, x.id].join('/')} />{room(x)}{x.items.map((t, n) => <div className="p-item" key={t.id}><span>{itemLabel(n)}</span><div className="grow"><div className="p-text"><Rich>{t.text}</Rich></div>{lines(t.lines)}</div></div>)}</div></div></Move> }))
      })
      // The examiner's circle sits beside the last line of a structured question.
      if (set.noWrite && onSheet(set)(s)) out.at(-1).circle = q.marks || '100'
    })
    finish()
  })
  if (TERM.includes(set.style) && sections.length) out.push({ id: 'end', node: <div className="p-finish">{set.style === 'model' ? w.luck : '*  *  *'}</div> })
  const key = set.key ? sections.flatMap((s, si) => (s.type === 'mcq' ? s.questions.map((q, i) => [starts[si] + i, q.correct]) : [])) : []
  if (key.length) out.push({ id: 'key', full: true, newPage: true, node: <div className="p-key"><h2>{w.key}</h2><div>{key.map(([n, c]) => <span key={n}><b>{n}.</b> {c ? `(${c})` : '–'}</span>)}</div></div> })
  return { blocks: out, width }
}

// Instructions on the left, the examiner's tables on the right. The questions begin on the next page.
function Cover({ paper, notes, w }) {
  const row = (x) => <tr key={x}><td>{x}</td><td /></tr>
  return (
    <div className="p-cover">
      <div className="p-cover-notes"><b>{w.important}</b><ul>{notes.map((n, i) => <li key={i}><Rich>{n}</Rich></li>)}</ul></div>
      <div>
        <b className="p-cover-title">{w.examiner}</b>
        <table className="p-table"><thead><tr><th>{w.part}</th><th>{w.qno}</th><th>{w.marks}</th></tr></thead><tbody>
          {coverParts(paper).flatMap((p) => p.rows.map((r, i) => <tr key={p.part + r}>{!i && <td rowSpan={p.rows.length}><b>{p.part}</b></td>}<td>{r}</td><td /></tr>))}
          <tr><td colSpan="2"><b>{w.total}</b></td><td /></tr></tbody></table>
        <table className="p-table"><thead><tr><th colSpan="2">{w.final}</th></tr></thead><tbody>{[w.digits, w.letters].map(row)}</tbody></table>
        <table className="p-table"><thead><tr><th colSpan="2">{w.sign}</th></tr></thead><tbody>{w.signers.map(row)}</tbody></table>
      </div>
    </div>
  )
}

// The marking scheme, under the same heading as the paper it belongs to.
function buildScheme(paper) {
  const w = WORDS[paper.settings.lang]
  const { blocks: out, width } = buildBlocks({ ...paper, sections: [] })
  out.push({ id: 'ms-title', full: true, node: <div className="ms-title"><b>{w.scheme}</b></div> })
  const special = paper.scheme.notes.split('\n').filter((x) => x.trim())
  if (special.length) out.push({ id: 'ms-notes', full: true, node: <div className="p-notes"><b>{w.special}</b><ul>{special.map((x, i) => <li key={i}><Rich>{x}</Rich></li>)}</ul></div> })
  const mark = (m) => m && <span className="p-marks"> ({w.marks} {m})</span>
  schemeRows(paper).forEach((r, i, all) => {
    const inset = { paddingLeft: `${2.3 + (r.level || 0) * 2.2}em` }
    const node = r.k === 'heading' ? <div className="ms-heading"><b>{r.label} <Rich>{r.text}</Rich>{mark(r.marks)}</b></div>
      : r.k === 'label' ? <div className="ms-row"><b>{r.text}</b></div>
        : r.k === 'each' ? <div className="ms-each"><b>{r.text}</b></div>
          : r.k === 'aim' || r.k === 'note' ? <div className="ms-row"><b>{r.label} : </b><Rich>{r.text}</Rich></div>
            : r.k === 'list' ? <div className="ms-row"><b>{r.label} :</b><ul>{r.items.map((x, k) => <li key={k}><Rich>{x}</Rich></li>)}</ul></div>
              : r.k === 'grid' ? <SchemeGrid cells={r.cells} w={w} />
                : r.k === 'image' ? <div style={inset}><Pic assets={paper.assets} img={r.image} /></div>
                  : r.k === 'point' ? <div className={'ms-point' + (all[i - 1]?.k === 'point' ? '' : ' first')}><span><Rich>{r.text}</Rich></span><b>{r.marks}</b></div>
                    : r.k === 'ask' ? <div className="ms-ask" style={{ paddingLeft: `${(r.level || 0) * 2.2}em` }}><b>{r.label}</b><div className="p-text"><b><Rich>{r.text}</Rich></b>{r.ans && <Rich>{r.ans}</Rich>}{mark(r.marks)}</div></div>
                      : <div className="ms-ans p-text" style={inset}><Rich>{r.text}</Rich></div>
    out.push({ id: 'ms' + i, section: r.s, q: r.q, keep: r.keep, node })
  })
  return { blocks: out, width }
}
function SchemeGrid({ cells, w }) {
  const rows = Math.ceil(cells.length / 4)
  return (
    <table className="p-table ms-grid"><thead><tr>{[0, 1, 2, 3].map((c) => <Fragment key={c}><th>{w.qno}</th><th>{w.ans}</th></Fragment>)}</tr></thead>
      <tbody>{Array.from({ length: rows }, (_, r) => <tr key={r}>{[0, 1, 2, 3].map((c) => { const x = cells[c * rows + r]; return <Fragment key={c}><td>{x && `${x[0]}.`}</td><td>{x && <b>{x[1] || '–'}</b>}</td></Fragment> })}</tr>)}</tbody></table>
  )
}

// These names are prefixed on the page: plain ".note" or ".side" already mean other things.
const fancy = [...TERM, 'ribbon', 'tab', 'side', 'note', 'badge', 'wave']
const onEmpty = (s) => !s.passage && !s.words && !s.image && !s.table && !s.space && !s.periodic

// Deals the measured blocks out to pages and columns.
function paginate(blocks, heights, cols) {
  const space = H - TOP - BOTTOM
  const pages = []
  let page; let used; let col
  const next = () => { page = { full: [], cols: Array.from({ length: cols }, () => []) }; pages.push(page); col = 0; used = [0, 0]; page.top = 0 }
  next()
  blocks.forEach((b, i) => {
    const h = heights[i] || 0
    if (b.newPage && (page.full.length || page.cols.some((c) => c.length))) next()
    if (b.full) { page.full.push(b); page.top += h; return }
    // The closing mark is left out rather than printed alone on one more page.
    if (b.id === 'end' && col + 1 >= cols && used[col] && page.top + used[col] + h > space) return
    let need = h // a heading stays with what follows it
    for (let k = i; blocks[k]?.keep && blocks[k + 1] && !blocks[k + 1].newPage; k++) need += heights[k + 1] || 0
    if (used[col] && page.top + used[col] + Math.min(need, space) > space) { if (col + 1 < cols) col++; else next() }
    else if (!used[col] && page.top && page.top + need > space && need <= space) next()
    page.cols[col].push(b); used[col] += h
  })
  return pages
}

// One sticker, picture or line of words on a page. It can be dragged when the editor asks.
function Decor({ d, assets, edit, say, pad }) {
  const shaped = ['text', 'box', 'lines', 'table'].includes(d.kind)
  const framed = d.kind === 'text' || d.kind === 'box'
  const style = { left: d.x, top: d.y, width: d.w, height: d.h || undefined, opacity: d.opacity / 100, color: d.color, ...(framed && { borderRadius: d.round, background: d.fill || undefined, border: d.line ? `${d.line}px ${d.dash ? 'dashed' : 'solid'} ${d.color}` : undefined }), transform: d.rot ? `rotate(${d.rot}deg)` : undefined }
  // Catches on the middle of the paper and on the two edges of the writing.
  const snap = (x) => { for (const at of [(W - d.w) / 2, pad, W - pad - d.w]) if (Math.abs(x - at) < 6) return Math.round(at); return x }
  // resize: true keeps the shape; 'w' or 'h' stretches a picture one way only.
  const drag = (ev, resize) => {
    if (!edit || ev.button) return
    ev.preventDefault(); ev.stopPropagation()
    edit.select(d.id)
    const page = ev.currentTarget.closest('.a4')
    const scale = page.getBoundingClientRect().width / W
    const from = { x: ev.clientX, y: ev.clientY }
    const tall = d.h || Math.round(ev.currentTarget.closest('.p-decor').offsetHeight)
    const key = 'move' + Date.now()
    const move = (e) => {
      const dx = (e.clientX - from.x) / scale; const dy = (e.clientY - from.y) / scale
      const wide = Math.round(Math.min(W, Math.max(24, d.w + dx)))
      edit.change(d.id, resize === 'w' ? { w: wide, h: tall } : resize === 'h' ? { h: Math.round(Math.min(H, Math.max(16, tall + dy))) } : resize ? (shaped && (d.size || d.kind !== 'text') ? { w: wide, h: Math.round(Math.min(H, Math.max(16, tall + dy))) } : { w: wide, ...(d.h && { h: Math.round((d.h * wide) / d.w) }) }) : { x: snap(Math.round(Math.min(W - 20, Math.max(20 - d.w, d.x + dx)))), y: Math.round(Math.min(H - 20, Math.max(0, d.y + dy))) }, key)
    }
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }
  const what = d.kind === 'image' ? (assets[d.asset] ? <img src={assets[d.asset].url} alt="" draggable={false} /> : null)
    : framed ? <span style={{ fontSize: d.size || Math.max(10, d.w / 9), fontWeight: d.light ? 400 : undefined, textAlign: d.align || undefined, padding: d.line || d.fill ? '2px 8px' : undefined }}><Rich>{say(d.text)}</Rich></span>
    : d.kind === 'lines' ? <div className="p-dlines">{Array.from({ length: Math.min(60, Math.max(1, Math.round((d.h || 81) / 27))) }, (_, i) => <i key={i} style={{ borderBottomStyle: d.dash ? 'solid' : 'dotted' }} />)}</div>
    : d.kind === 'table' ? <div className="p-dtable" style={{ gridTemplateColumns: `repeat(${d.cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${d.rows}, minmax(0, 1fr))`, fontSize: d.size || 13 }}>{Array.from({ length: d.rows * d.cols }, (_, i) => <span key={i}><Rich>{say(d.cells[Math.floor(i / d.cols)]?.[i % d.cols] || '')}</Rich></span>)}</div>
      : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={DECOR[d.name] || DECOR.star} /></svg>
  return (
    <div className={'p-decor ' + d.kind + (framed && d.h ? ' tall' : '') + (edit ? ' live' : '') + (edit?.selected === d.id ? ' on' : '')} style={style} onPointerDown={(e) => drag(e)} onClick={(e) => e.stopPropagation()}>
      {what}
      {edit?.selected === d.id && <>{(d.kind === 'image' || shaped) && <><i className="p-grip e" onPointerDown={(e) => drag(e, 'w')} /><i className="p-grip s" onPointerDown={(e) => drag(e, 'h')} /></>}<i className="p-grip" onPointerDown={(e) => drag(e, true)} /></>}
    </div>
  )
}

export default function PaperPages({ data, onPick, active, first, decorEdit, pageEdit, onPages, movable, free, scheme }) {
  // A free account: no logo or answer page, and a small mark at the foot.
  const paper = useMemo(() => { const p = scheme ? schemePaper(normalizePaper(data)) : normalizePaper(data); return free ? { ...p, settings: { ...p.settings, logo: '', key: false } } : p }, [data, free, scheme])
  const { blocks, width } = useMemo(() => (scheme ? buildScheme(paper) : buildBlocks(paper)), [paper, scheme])
  const measure = useRef(null)
  const [pages, setPages] = useState([])
  const [fonts, setFonts] = useState(0)
  const set = paper.settings
  useEffect(() => { document.fonts.ready.then(() => setFonts(1)) }, [])
  useLayoutEffect(() => {
    const run = () => { if (measure.current) setPages(paginate(blocks, [...measure.current.children].map((e) => e.offsetHeight), set.cols)) }
    run()
    // A font that arrives late changes the heights.
    document.fonts.addEventListener?.('loadingdone', run)
    return () => document.fonts.removeEventListener?.('loadingdone', run)
  }, [blocks, set.cols, set.font, set.noWrite, fonts])

  const w = WORDS[set.lang]
  const look = { fontSize: set.size, '--accent': /^#[0-9a-f]{6}$/i.test(set.accent) ? set.accent : '#1433c4', '--border': set.borderColor, fontFamily: FONTS[set.font] + ", 'Noto Sans Sinhala', system-ui, sans-serif" }
  useEffect(() => { onPages?.(pages.length) }, [pages.length]) // eslint-disable-line react-hooks/exhaustive-deps
  const spot = (b) => ({ ...(b.gap && { paddingTop: b.gap }), ...(b.box && { marginLeft: b.box.x + '%', width: b.box.w + '%' }) })
  const draw = (b) => <div key={b.id} style={spot(b)} data-section={b.section} draggable={movable && b.section ? true : undefined} onDragStart={movable && b.section ? (e) => { e.dataTransfer.setData('text/x-section', b.section); e.dataTransfer.effectAllowed = 'move' } : undefined} className={'p-block' + (active && b.q === active ? ' active' : '')} onClick={onPick && (b.section || b.id) ? () => onPick(b) : undefined}>{b.node}{b.circle && <span className="p-circle"><i />{b.circle}</span>}</div>
  const column = set.noWrite && new Set(paper.sections.filter(onSheet(set)).map((s) => s.id))
  return (
    <div className={'paper-pages ' + (fancy.includes(set.style) ? 'st-' : '') + set.style + (set.unit ? ' by-unit' : '') + (set.border ? ' bd bd-' + set.border : '')} style={look} lang={set.lang}>
      <div className="p-measure" ref={measure} aria-hidden="true">{blocks.map((b) => <div className="p-block" key={b.id} style={{ ...(b.gap && { paddingTop: b.gap }), width: b.full ? W - set.pad * 2 - (set.noWrite ? COLUMN : 0) : width * ((b.box?.w || 100) / 100) }}>{b.node}</div>)}</div>
      <PageEdit.Provider value={pageEdit || null}>{(first ? pages.slice(0, 1) : pages).map((p, i) => (
        <article className="a4" key={i} aria-label={`${i + 1} / ${pages.length}`}>
          {set.watermark && <div className="p-water" aria-hidden="true">{set.watermark}</div>}
          {set.style === 'board' ? i > 0 && <div className="p-running ruled"><span>{gradeLabel(paper.header.grade, set.lang)}</span><b>{String(i + set.page).padStart(2, '0')}</b><span>{[paper.header.subject, paper.header.paperNo].filter(Boolean).join(' – ')}</span></div>
            : <div className="p-running"><b>{set.style !== 'model' && paper.header.code}</b><span>{set.style !== 'model' && (i > 0 || !['exam', 'unit', 'none', 'term'].includes(set.style)) && `- ${i + set.page} -`}</span><span>{set.style === 'model' && w.page.replace('{0}', i + set.page).replace('{1}', pages.length + set.page - 1)}</span></div>}
          {column && p.cols.some((c) => c.some((b) => column.has(b.section))) && <div className="p-nowrite" style={{ right: set.pad - 17 }}>{set.lang === 'en' ? 'Do not write in this column.' : 'මේ තීරුවේ කිසිවක් නොලියන්න.'}</div>}
          <div className={'p-frame' + (set.noWrite && !(set.cover && !i) ? ' narrow' : '')} style={{ left: set.pad - 18, right: set.pad - 18 }}>
            {p.full.map(draw)}
            <div className="p-cols">{p.cols.map((c, k) => <div key={k}>{c.map(draw)}</div>)}</div>
          </div>
          {['adv', 'term', 'model'].includes(set.style) && <div className="p-foot">{set.style !== 'model' ? paper.header.school : [paper.header.exam, paper.header.by].filter(Boolean).join(' – ')}</div>}
          {['adv', 'exam', 'term'].includes(set.style) && !scheme && i < pages.length - 1 && <div className="p-next">{set.style === 'adv' ? w.nextNo.replace('{0}', i + set.page + 1) : w.next}</div>}
          {paper.decor.filter((d) => d.every || Math.min(d.page, pages.length - 1) === i).map((d) => <Decor key={d.id} d={d} pad={set.pad} assets={paper.assets} edit={decorEdit} say={(text) => fillHead(text, paper, { page: i + set.page, pages: pages.length + set.page - 1, names: decorEdit?.names })} />)}
          {free && <span className="p-brand">RawDesign</span>}
        </article>
      ))}</PageEdit.Provider>
    </div>
  )
}
