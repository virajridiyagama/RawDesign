import { SIZES, fitIn, pickPages, sides } from '../../../shared/sheets.js'
import { countOf, sheetsOf, times } from '../../../shared/diary.js'
import { pdfOf } from '../../../shared/pdf.js'
import { DiaryPanel } from './DiaryMaker.jsx'
import { SizeOptions } from '../paper/Take.jsx'
import { tr } from '../i18n.js'
import { PLANS } from '../content.jsx'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { api, download } from '../api.js'
import { loadFonts } from '../canvas.js'
import SInput from '../SInput.jsx'
import { FONTS } from '../canvas.js'
import { PageThumb } from './DesignThumb.jsx'
import { BackgroundPanel, BrandPanel, ColorBtn, ElementsPanel, LayersPanel, ProBadge, TemplatesPanel, TextPanel, UploadsPanel } from './Panels.jsx'
import { DIARY_SIZES } from './diary.js'
import { PRESETS, blankPage, iconEl, imageEl, pruned, recolorArt, resizeDesign, shapeEl, textEl, uid } from './model.js'
import { clearTextCache, drawPage, fitText, loadAssets, loadImage, pageToCanvas, removeBackground, shrinkFile } from './render.js'
import { BLENDS, CropDialog, DrawPanel, EraseDialog, PhotoPanel, ShadowFields } from './PhotoTools.jsx'
import { Ico, LINES, MASKS } from './shapes.jsx'
import { CONTACT } from '../site.jsx'
import AiImage, { nearestRatio } from '../AiImage.jsx'
import { LibraryDialog, addToLibrary } from '../Library.jsx'
import { useDocument } from '../useDocument.js'
import ProjectsPanel from '../Projects.jsx'
import { newBlank } from '../../../shared/paper.js'

const FONT_NAMES = { noto: 'Noto Sans', gemunu: 'Gemunu Libre', abhaya: 'Abhaya Libre', yaldevi: 'Yaldevi', bricolage: 'Bricolage (English)', figtree: 'Figtree (English)', dmserif: 'DM Serif (English)', caveat: 'Caveat (English)', maname: 'Maname', playfair: 'Playfair (English)', script: 'Great Vibes (English)', stick: 'Stick No Bills', serif: 'Noto Serif' }
const RAIL = [['work', 'folder', tr('මගේ වැඩ')], ['templates', 'grid', 'Templates'], ['elements', 'shapes', 'Elements'], ['text', 'text', tr('අකුරු')], ['uploads', 'upload', 'Uploads'], ['photo', 'image', 'Photo'], ['draw', 'pencil', tr('අඳින්න')], ['diary', 'calendar', 'Diary'], ['ai', 'spark', 'AI'], ['background', 'palette', tr('පසුබිම')], ['layers', 'layers', 'Layers'], ['brand', 'crown', 'Brand']]
const rad = (d) => (d * Math.PI) / 180
const spin = (x, y, d) => [x * Math.cos(rad(d)) - y * Math.sin(rad(d)), x * Math.sin(rad(d)) + y * Math.cos(rad(d))]
const mid = (e) => [e.x + e.w / 2, e.y + e.h / 2]
// Upright box around a rotated element.
const bounds = (e) => {
  const [cx, cy] = mid(e)
  const c = Math.abs(Math.cos(rad(e.rot))); const s = Math.abs(Math.sin(rad(e.rot)))
  const w = e.w * c + e.h * s; const h = e.w * s + e.h * c
  return { x: cx - w / 2, y: cy - h / 2, w, h }
}
const union = (list) => {
  const x = Math.min(...list.map((b) => b.x)); const y = Math.min(...list.map((b) => b.y))
  return { x, y, w: Math.max(...list.map((b) => b.x + b.w)) - x, h: Math.max(...list.map((b) => b.y + b.h)) - y }
}
let clipboard = null // survives switching pages and designs
const typing = (t) => t.closest?.('input, textarea, select')

async function designBody(now) {
  const data = pruned(now.data)
  const small = await pageToCanvas(data, data.pages[0], 320 / Math.max(data.w, data.h))
  return { type: 'design', title: now.title, data, thumb: small.toDataURL('image/jpeg', 0.7) }
}

export default function Studio({ doc, setDoc, user, back, leaveRef, refreshUser, sinhala, toggleSinhala, switchDoc }) {
  const design = doc.data
  const [pi, setPi] = useState(0)
  const [sel, setSel] = useState([])
  const [editing, setEditing] = useState(null)
  // Stays on the Projects list after opening something from it.
  const [tab, setTab] = useState(() => (sessionStorage.getItem('paperTab') === 'work' ? 'work' : window.innerWidth < 800 ? '' : doc.data.diary ? 'diary' : 'templates'))
  useEffect(() => { sessionStorage.removeItem('paperTab') }, [])
  const [zoom, setZoom] = useState(0) // 0 = fit
  const [fit, setFit] = useState(0.4)
  const [images, setImages] = useState(new Map())
  const [ready, setReady] = useState(false)
  const [guides, setGuides] = useState([])
  const [marquee, setMarquee] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dialog, setDialog] = useState('')
  const [present, setPresent] = useState(false)
  const [done, setDone] = useState(0) // pages ready while a long file is made
  const [when, setWhen] = useState(0) // which day of a repeating page is shown
  const [brand, setBrand] = useState({ colors: [], logo: '' })
  const [pen, setPen] = useState({ kind: 'pen', color: '#1433c4', width: 0.8, opacity: 100 })
  const [ink, setInk] = useState(null)
  const canvas = useRef(null); const stage = useRef(null); const scroller = useRef(null)
  const index = Math.min(pi, design.pages.length - 1)
  const page = design.pages[index]
  const time = Math.min(when, times(page.repeat) - 1)
  const z = zoom || fit
  const chosen = page.els.filter((e) => sel.includes(e.id))
  const one = chosen.length === 1 ? chosen[0] : null

  // ---- changing the design ----
  const d = useDocument(doc, setDoc, designBody, setError)
  const { latest, put, commit, remember, save, status } = d
  leaveRef.current = d.leave
  const withPage = (d, fn) => ({ ...d, pages: d.pages.map((p, i) => (i === index ? fn(p) : p)) })
  const editPage = (fn, key) => commit(withPage(latest.current.data, fn), key)
  const patch = (ids, change, key) => editPage((p) => ({ ...p, els: p.els.map((e) => (ids.includes(e.id) ? fitText({ ...e, ...(typeof change === 'function' ? change(e) : change) }) : e)) }), key)
  const set = (change, key = Object.keys(change)[0]) => patch(sel, change, sel.join() + key)
  const undo = () => { d.undo(); setEditing(null) }
  const redo = () => { d.redo(); setEditing(null) }

  const add = (...els) => { editPage((p) => ({ ...p, els: [...p.els, ...els] })); setSel(els.map((e) => e.id)); setEditing(null); if (window.innerWidth < 800) setTab('') }
  const centre = (e) => ({ ...e, x: (design.w - e.w) / 2, y: (design.h - e.h) / 2 })
  const unit = Math.min(design.w, design.h)
  const addText = (text, { size, ...o }) => add(centre(textEl({ text, w: design.w * 0.7, size: Math.round(unit * size), ...o })))
  const addShape = (s) => add(centre(LINES.includes(s) ? shapeEl(s, unit * 0.5, Math.max(3, unit * 0.008)) : shapeEl(s, unit * 0.28, unit * 0.28)))
  const addImage = async (id, url, at) => {
    const img = await loadImage(url)
    const s = Math.min((design.w * 0.6) / img.width, (design.h * 0.6) / img.height)
    const el = centre(imageEl(id, img.width * s, img.height * s))
    if (at) { el.x = at[0] - el.w / 2; el.y = at[1] - el.h / 2 }
    const d = latest.current.data
    commit(withPage({ ...d, assets: { ...d.assets, [id]: url } }, (p) => ({ ...p, els: [...p.els, el] })))
    setSel([el.id])
  }
  const addFiles = async (files, at) => {
    setError('')
    const frame = at && hit(at)
    if (frame?.type === 'image' && frame.ph && !frame.lock && files.length === 1) { // dropped on a sample photo
      try { replacePhoto(frame.id, (await shrinkFile(files[0])).url) } catch (e) { setError(e.message); return }
      return addToLibrary(files[0]).catch((e) => setError(e.message))
    }
    for (const f of files) { try { await addImage(uid(), (await shrinkFile(f)).url, at) } catch (e) { setError(e.message); continue }
      addToLibrary(f).catch((e) => setError(e.message)) } // kept for the next design too
  }
  // Puts another picture in the same place, keeping its size, shape and effects.
  const replacePhoto = (id, url) => {
    const asset = uid(); const now = latest.current.data
    commit(withPage({ ...now, assets: { ...now.assets, [asset]: url } }, (p) => ({ ...p, els: p.els.map((e) => (e.id === id ? { ...e, asset, crop: null, zoom: 1, fx: 50, fy: 50, ph: undefined } : e)) })))
    setSel([id])
  }
  const cropPhoto = (crop, ratio) => { const h = Math.sqrt((one.w * one.h) / ratio); const w = h * ratio; const [cx, cy] = mid(one); set({ crop, zoom: 1, fx: 50, fy: 50, w, h, x: cx - w / 2, y: cy - h / 2 }, 'crop'); setDialog('') }
  const setBackground = (url) => { const id = uid(); const now = latest.current.data; commit(withPage({ ...now, assets: { ...now.assets, [id]: url } }, (p) => ({ ...p, bg: { type: 'image', asset: id } }))); setSel([]) }
  const place = (u) => addImage(uid(), u.url).catch((e) => setError(e.message))
  const remove = () => { const ids = page.els.filter((e) => sel.includes(e.id) && !e.lock).map((e) => e.id); if (ids.length) editPage((p) => ({ ...p, els: p.els.filter((e) => !ids.includes(e.id)) })); setSel([]) }
  const copy = () => { if (chosen.length) clipboard = { els: chosen, assets: Object.fromEntries(chosen.filter((e) => e.asset).map((e) => [e.asset, design.assets[e.asset]])) } }
  const paste = () => {
    if (!clipboard) return
    const off = unit * 0.03
    const els = clipboard.els.map((e) => ({ ...e, id: uid(), tpl: undefined, lock: false, x: e.x + off, y: e.y + off }))
    const d = latest.current.data
    commit(withPage({ ...d, assets: { ...d.assets, ...clipboard.assets } }, (p) => ({ ...p, els: [...p.els, ...els] })))
    setSel(els.map((e) => e.id))
  }
  const duplicate = () => { const old = clipboard; copy(); paste(); clipboard = old }
  const reorder = (id, by) => editPage((p) => {
    const els = [...p.els]; const i = els.findIndex((e) => e.id === id)
    const j = Math.max(0, Math.min(els.length - 1, by === Infinity ? els.length - 1 : by === -Infinity ? 0 : i + by))
    els.splice(j, 0, els.splice(i, 1)[0])
    return { ...p, els }
  })
  const align = (how) => {
    const box = chosen.length > 1 ? union(chosen.map(bounds)) : { x: 0, y: 0, w: design.w, h: design.h }
    patch(sel, (e) => {
      const b = bounds(e)
      const nx = { left: box.x, centre: box.x + (box.w - b.w) / 2, right: box.x + box.w - b.w }[how]
      const ny = { top: box.y, middle: box.y + (box.h - b.h) / 2, bottom: box.y + box.h - b.h }[how]
      return { ...(nx !== undefined && { x: e.x + nx - b.x }), ...(ny !== undefined && { y: e.y + ny - b.y }) }
    })
  }
  const applyTemplate = (t) => {
    const made = t.make(t.color)
    const fitted = made.w === design.w && made.h === design.h ? made : resizeDesign(made, design.w, design.h)
    const now = latest.current.data
    const pages = now.pages.flatMap((p, i) => (i === index ? fitted.pages.map((q, n) => (n ? q : { ...q, id: p.id })) : [p]))
    commit({ ...now, assets: { ...now.assets, ...fitted.assets }, pages }); setSel([]); setEditing(null)
    if (window.innerWidth < 800) setTab('')
  }

  // ---- pages ----
  const setPages = (pages, at) => { commit({ ...latest.current.data, pages }); setPi(at); setSel([]); setEditing(null) }
  const insertPage = (p) => setPages([...design.pages.slice(0, index + 1), p, ...design.pages.slice(index + 1)], index + 1)
  const copyPage = () => insertPage({ ...page, id: uid(), els: page.els.map((e) => ({ ...e, id: uid() })) })
  const dropPage = () => design.pages.length > 1 && setPages(design.pages.filter((_, i) => i !== index), Math.max(0, index - 1))
  const movePage = (by) => { const j = index + by; if (j < 0 || j >= design.pages.length) return; const p = [...design.pages]; [p[index], p[j]] = [p[j], p[index]]; setPages(p, j) }

  // ---- loading and drawing ----
  useEffect(() => { loadFonts().then(() => { clearTextCache(); setReady(true) }) }, [])
  useEffect(() => { let live = true; loadAssets(design.assets).then((m) => live && setImages(m)); return () => { live = false } }, [design.assets])
  useEffect(() => { api('/brand').then(setBrand, () => {}) }, [])
  useLayoutEffect(() => {
    const el = scroller.current
    const measure = () => setFit(Math.max(0.05, Math.min((el.clientWidth - 48) / design.w, (el.clientHeight - 72) / design.h, 1.5)))
    const ro = new ResizeObserver(measure)
    ro.observe(el); measure()
    return () => ro.disconnect()
  }, [design.w, design.h])
  useEffect(() => {
    const c = canvas.current
    const s = Math.min(z * (window.devicePixelRatio || 1), 3200 / Math.max(design.w, design.h))
    c.width = Math.round(design.w * s); c.height = Math.round(design.h * s)
    const ctx = c.getContext('2d')
    ctx.scale(s, s)
    drawPage(ctx, design, page, images, { hide: editing, at: time })
  }, [design, page, images, z, ready, editing, time])

  // ---- mouse and touch ----
  const at = (ev) => { const r = stage.current.getBoundingClientRect(); return [(ev.clientX - r.left) / z, (ev.clientY - r.top) / z] }
  const hit = ([x, y]) => [...page.els].reverse().find((e) => {
    const [cx, cy] = mid(e); const [dx, dy] = spin(x - cx, y - cy, -e.rot); const pad = 5 / z
    return Math.abs(dx) <= e.w / 2 + pad && Math.abs(dy) <= e.h / 2 + pad
  })
  // Follows the pointer until it is released; the whole gesture is one undo step.
  const gesture = (ev, onMove, onEnd) => {
    const before = latest.current.data; const from = at(ev); const id = ev.pointerId; let moved = false
    const move = (e) => {
      if (e.pointerId !== id) return
      const p = at(e)
      if (!moved && Math.hypot(p[0] - from[0], p[1] - from[1]) * z < 3) return
      moved = true; onMove(p[0] - from[0], p[1] - from[1], p, e)
    }
    const end = (e) => {
      if (e.pointerId !== id) return
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end)
      setGuides([]); setMarquee(null)
      if (latest.current.data !== before) remember(before)
      onEnd?.(moved)
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end)
  }
  const live = (els) => put(withPage(latest.current.data, (p) => ({ ...p, els: p.els.map((e) => els.get(e.id) || e) })))

  const startMove = (ev, ids) => {
    const items = page.els.filter((e) => ids.includes(e.id) && !e.lock)
    if (!items.length) return
    const box = union(items.map(bounds))
    const rest = page.els.filter((e) => !ids.includes(e.id)).map(bounds)
    const xs = [0, design.w / 2, design.w, ...rest.flatMap((b) => [b.x, b.x + b.w / 2, b.x + b.w])]
    const ys = [0, design.h / 2, design.h, ...rest.flatMap((b) => [b.y, b.y + b.h / 2, b.y + b.h])]
    const snap = (start, size, d, lines) => {
      let best = null
      for (const l of lines) for (const o of [0, size / 2, size]) { const gap = l - (start + d + o); if (Math.abs(gap) < 6 / z && (!best || Math.abs(gap) < Math.abs(best[0]))) best = [gap, l] }
      return best || [0, null]
    }
    gesture(ev, (dx, dy, _, e) => {
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0 }
      const [gx, lx] = snap(box.x, box.w, dx, xs); const [gy, ly] = snap(box.y, box.h, dy, ys)
      setGuides([lx !== null && ['x', lx], ly !== null && ['y', ly]].filter(Boolean))
      live(new Map(items.map((i) => [i.id, { ...i, x: i.x + dx + gx, y: i.y + dy + gy }])))
    })
  }
  // Freehand line, kept as one element with its points inside a 0-1 box.
  const startInk = (ev) => {
    const pts = [at(ev)]; const thick = (pen.width / 100) * unit
    const make = () => {
      const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]); const x = Math.min(...xs) - thick / 2; const y = Math.min(...ys) - thick / 2
      const w = Math.max(...xs) - x + thick / 2; const h = Math.max(...ys) - y + thick / 2
      const r = (n) => Math.round(n * 1e4) / 1e4
      return { id: uid(), type: 'draw', x, y, w, h, w0: w, rot: 0, opacity: pen.opacity, fill: pen.color, pen: thick, pts: pts.map((p) => [r((p[0] - x) / w), r((p[1] - y) / h)]), ...(pen.kind === 'high' && { blend: 'multiply' }) }
    }
    setSel([]); setInk(pts.map((p) => p.join(' ')).join(' L'))
    const id = ev.pointerId
    const move = (e) => { if (e.pointerId !== id) return; const p = at(e); const l = pts.at(-1); if (Math.hypot(p[0] - l[0], p[1] - l[1]) * z < 3 || pts.length > 3000) return; pts.push(p); setInk(pts.map((q) => q.join(' ')).join(' L')) }
    const end = (e) => { if (e.pointerId !== id) return; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); setInk(null); editPage((p) => ({ ...p, els: [...p.els, make()] })) }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end)
  }
  const stageDown = (ev) => {
    if (ev.button) return
    if (typing(document.activeElement)) document.activeElement.blur()
    if (tab === 'draw') return startInk(ev)
    const p = at(ev); const e = hit(p)
    if (editing && e?.id === editing) return
    setEditing(null)
    if (!e) {
      if (!ev.shiftKey) setSel([])
      const start = p
      return gesture(ev, (dx, dy) => {
        const m = { x: Math.min(start[0], start[0] + dx), y: Math.min(start[1], start[1] + dy), w: Math.abs(dx), h: Math.abs(dy) }
        setMarquee(m)
        setSel(page.els.filter((el) => { const b = bounds(el); return !el.lock && b.x < m.x + m.w && b.x + b.w > m.x && b.y < m.y + m.h && b.y + b.h > m.y }).map((el) => el.id))
      })
    }
    const ids = ev.shiftKey ? (sel.includes(e.id) ? sel.filter((i) => i !== e.id) : [...sel, e.id]) : sel.includes(e.id) ? sel : [e.id]
    setSel(ids)
    startMove(ev, ids)
  }
  const stageDouble = (ev) => { const e = hit(at(ev)); if (e?.type === 'text' && !e.lock) { setSel([e.id]); setEditing(e.id) } if (e?.type === 'image' && !e.lock && tab !== 'draw') { setSel([e.id]); if (e.ph) setDialog('replace'); else setTab('photo') } }
  const startResize = (ev, hx, hy) => {
    ev.stopPropagation()
    const e = one; const [cx, cy] = mid(e); const corner = hx && hy
    gesture(ev, (dx, dy, _, me) => {
      const [lx, ly] = spin(dx, dy, -e.rot)
      let w = Math.max(8, e.w + lx * hx); let h = Math.max(4, e.h + ly * hy)
      let next = e
      if (corner && (e.type !== 'shape' || me.shiftKey)) { const s = Math.max(w / e.w, h / e.h, 0.02); w = e.w * s; h = e.h * s }
      if (e.type === 'text') { next = fitText({ ...e, w: Math.max(w, 20), size: corner ? Math.max(6, e.size * (w / e.w)) : e.size }); w = next.w; h = next.h }
      const [ox, oy] = spin(((w - e.w) / 2) * hx, ((h - e.h) / 2) * (hy || (e.type === 'text' ? 1 : 0)), e.rot)
      live(new Map([[e.id, { ...next, w, h, x: cx + ox - w / 2, y: cy + oy - h / 2 }]]))
    })
  }
  const startRotate = (ev) => {
    ev.stopPropagation()
    const e = one; const [cx, cy] = mid(e)
    gesture(ev, (_, __, [x, y], me) => {
      let a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI + 90
      const near = Math.round(a / (me.shiftKey ? 15 : 45)) * (me.shiftKey ? 15 : 45)
      if (me.shiftKey || Math.abs(a - near) < 4) a = near
      live(new Map([[e.id, { ...e, rot: Math.round((a + 360) % 360) }]]))
    })
  }

  // ---- keyboard ----
  const keys = useRef(null)
  keys.current = (e) => {
    const k = e.key.toLowerCase(); const mod = e.ctrlKey || e.metaKey
    if (present) { if (k === 'escape') setPresent(false); if (['arrowright', ' ', 'pagedown'].includes(k)) setPi(Math.min(index + 1, design.pages.length - 1)); if (['arrowleft', 'pageup'].includes(k)) setPi(Math.max(index - 1, 0)); return }
    if (dialog) { if (k === 'escape') setDialog(''); return }
    if (mod && k === 's') { e.preventDefault(); save().catch(() => {}); return }
    if (k === 'escape') { setEditing(null); if (!typing(e.target)) setSel([]); return }
    if (typing(e.target)) return
    if (mod && k === 'z') { e.preventDefault(); (e.shiftKey ? redo : undo)() }
    else if (mod && k === 'y') { e.preventDefault(); redo() }
    else if (mod && k === 'a') { e.preventDefault(); setSel(page.els.filter((x) => !x.lock).map((x) => x.id)) }
    else if (mod && k === 'd') { e.preventDefault(); if (sel.length) duplicate() }
    else if (mod && k === 'c') copy()
    else if (mod && k === 'x') { copy(); remove() }
    else if ((k === 'delete' || k === 'backspace') && sel.length) { e.preventDefault(); remove() }
    else if (k === 'enter' && one?.type === 'text' && !one.lock && e.target === document.body) { e.preventDefault(); setEditing(one.id) }
    else if (k.startsWith('arrow') && sel.length) {
      e.preventDefault()
      const n = e.shiftKey ? 20 : 2
      patch(page.els.filter((x) => sel.includes(x.id) && !x.lock).map((x) => x.id), (x) => ({ x: x.x + (k === 'arrowright' ? n : k === 'arrowleft' ? -n : 0), y: x.y + (k === 'arrowdown' ? n : k === 'arrowup' ? -n : 0) }), 'nudge')
    }
  }
  const pasted = useRef(null)
  pasted.current = (e) => {
    if (typing(e.target) || dialog || present) return
    const files = [...(e.clipboardData?.files || [])].filter((f) => f.type.startsWith('image/'))
    if (files.length) addFiles(files); else paste()
  }
  useEffect(() => {
    const kd = (e) => keys.current(e); const pa = (e) => pasted.current(e)
    const shut = (e) => document.querySelectorAll('details.pop[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false })
    window.addEventListener('keydown', kd); window.addEventListener('paste', pa); window.addEventListener('pointerdown', shut)
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('paste', pa); window.removeEventListener('pointerdown', shut) }
  }, [])

  // ---- Pro tools and download ----
  const needPro = () => setDialog('pro')
  const pro = (fn) => () => (user.pro ? fn() : needPro())
  const cutOut = pro(async () => {
    setBusy(true); setError('')
    try {
      const url = await removeBackground(design.assets[one.asset]); const id = uid(); const d = latest.current.data
      commit(withPage({ ...d, assets: { ...d.assets, [id]: url } }, (p) => ({ ...p, els: p.els.map((e) => (e.id === one.id ? { ...e, asset: id } : e)) })))
    } catch (e) { setError(e.message) }
    setBusy(false)
  })
  const exportAs = async ({ format, scale, transparent, all, paper, layout, pages: wanted }) => {
    setBusy(true); setError(''); setDone(0)
    try {
      const name = (doc.title || 'design').replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'design'
      const picture = async (p, i, s) => {
        const canvas = await pageToCanvas(design, p, s, { transparent: transparent && format === 'png', at: i })
        if (!user.pro) stamp(canvas)
        return canvas
      }
      const count = () => api('/exports', { method: 'POST', body: { kind: format.toUpperCase() + ' design' } }) // counted only after the file is ready
      if (format === 'pdf') {
        const list = all ? sheetsOf(design.pages) : [{ page, i: time }]
        const pdf = pdfOf(); const own = [design.w, design.h].map((px) => (px * 210) / 1240)
        const wide = layout !== 'one' && list.length > 1; const across = design.w > design.h
        const [W, H] = SIZES[paper] ? (across !== wide ? [...SIZES[paper]].reverse() : SIZES[paper]) : wide ? [own[0] * 2, own[1]] : own
        const room = wide ? W / 2 : W; const { s, x, y } = fitIn(own[0], own[1], room, H)
        let n = 0
        for (const side of sides(all ? pickPages(wanted, list.length) : [1], wide ? layout : 'one')) {
          const pictures = []
          for (const [k, no] of side.entries()) {
            if (!no) continue
            const canvas = await picture(list[no - 1].page, list[no - 1].i, scale)
            const jpeg = await new Promise((ok, no2) => canvas.toBlob((b) => (b ? ok(b) : no2(new Error(tr('File එක හදන්න බැරි වුණා. පිටු ටිකෙන් ටික ගන්න.')))), 'image/jpeg', 0.88))
            pictures.push({ jpeg, pw: canvas.width, ph: canvas.height, x: room * k + x, y, w: own[0] * s, h: own[1] * s })
            canvas.width = canvas.height = 0 // a long diary must not keep every page in memory
            setDone(++n)
          }
          pdf.page(W, H, pictures)
        }
        await count()
        const url = URL.createObjectURL(new Blob(pdf.end(), { type: 'application/pdf' }))
        download(url, `${name}.pdf`); setTimeout(() => URL.revokeObjectURL(url), 60000)
      } else {
        const urls = []
        for (const p of all ? design.pages : [page]) urls.push((await picture(p, all ? 0 : time, scale)).toDataURL(format === 'jpg' ? 'image/jpeg' : 'image/png', 0.93))
        await count()
        for (const [i, u] of urls.entries()) { download(u, `${name}${urls.length > 1 ? '-' + (i + 1) : ''}.${format}`); await new Promise((r) => setTimeout(r, 250)) }
      }
      setDialog('')
    } catch (e) { setError(e.message); setDialog('') }
    setBusy(false)
    refreshUser()
  }

  const used = [...new Set(design.pages.flatMap((p) => p.els.flatMap((e) => [e.color, e.fill])).filter((c) => /^#[0-9a-f]{6}$/i.test(c || '')))].slice(0, 12)
  const palette = [...brand.colors, ...used]
  const editEl = page.els.find((e) => e.id === editing)
  const box = (e) => ({ left: e.x * z, top: e.y * z, width: e.w * z, height: e.h * z, transform: `rotate(${e.rot}deg)` })

  return (
    <div className="studio">
      <header className="studio-top">
        <button className="back" onClick={back}><span aria-hidden="true">←</span> {tr('ආපසු')}</button>
        <button onClick={undo} disabled={!d.canUndo} aria-label="Undo" title="Ctrl + Z">↶</button>
        <button onClick={redo} disabled={!d.canRedo} aria-label="Redo" title="Ctrl + Y">↷</button>
        <input className="doc-title" aria-label={tr('Design එකේ නම')} placeholder={tr('නමක් දෙන්න')} maxLength={160} value={doc.title || ''} onChange={(e) => setDoc({ ...doc, title: e.target.value, dirty: true })} />
        <span className="save-state" role="status">{status}</span>
        <button className="wide" onClick={toggleSinhala} title="Ctrl + M" aria-pressed={sinhala}>{sinhala ? tr('සිංහල typing') : 'English typing'}</button>
        <button className="wide" onClick={pro(() => setDialog('resize'))}>Resize <ProBadge /></button>
        <button className="wide" onClick={() => { setSel([]); setEditing(null); setPresent(true) }}>Present</button>
        <button className="gold" onClick={() => setDialog('download')}>Download</button>
      </header>

      <div className="studio-body">
        <nav className="rail" aria-label={tr('මෙවලම්')}>{RAIL.map(([k, icon, name]) => <button key={k} aria-pressed={tab === k} onClick={() => setTab(tab === k ? '' : k)}><Ico name={icon} size={22} />{name}</button>)}</nav>
        {tab && (
          <aside className="panel">
            <div className="row"><h2 className="grow">{RAIL.find(([k]) => k === tab)[2]}</h2><button onClick={() => setTab('')} aria-label={tr('වහන්න')}>✕</button></div>
            {tab === 'work' && <ProjectsPanel currentId={doc._id} onError={setError} onRenamed={(title) => setDoc((now) => ({ ...now, title }))}
              open={(id) => { sessionStorage.setItem('paperTab', 'work'); switchDoc(id) }} onNew={() => switchDoc(null, { type: 'paper', title: '', data: newBlank(sinhala ? 'si' : 'en') })} />}
            {tab === 'templates' && <TemplatesPanel design={design} onApply={applyTemplate} />}
            {tab === 'elements' && <ElementsPanel onShape={addShape} onIcon={(i) => add(centre(iconEl(i, unit * 0.2)))} onEmoji={(t) => addText(t, { size: 0.16, lh: 1.25 })} />}
            {tab === 'text' && <TextPanel onAdd={addText} />}
            {tab === 'uploads' && <UploadsPanel assets={design.assets} onAdd={(id) => addImage(id, design.assets[id])} onPlace={place} onError={setError} />}
            {tab === 'ai' && <AiImage user={user} refreshUser={refreshUser} start={nearestRatio(design.w, design.h)} actions={[[tr('පසුබිමට දාන්න'), (m) => setBackground(m.url)], [tr('පිටුවට දාන්න'), place]]} />}
            {tab === 'background' && <BackgroundPanel bg={page.bg} brand={brand} onBg={(bg) => editPage((p) => ({ ...p, bg }), 'bg')} onArt={(c) => editPage((p) => recolorArt(p, c))} />}
            {tab === 'photo' && (one?.type === 'image' ? <PhotoPanel key={one.id} e={one} url={design.assets[one.asset]} palette={palette} busy={busy} onSet={set} onCrop={() => setDialog('crop')} onErase={() => setDialog('erase')} onReplace={() => setDialog('replace')} onCut={cutOut} />
              : <><p className="note">{tr('පිටුවේ photo එකක් ඔබලා තෝරන්න. නැත්නම් අලුත් එකක් දාන්න.')}</p><button className="primary wide-btn" onClick={() => setTab('uploads')}>{tr('Photo එකක් දාන්න')}</button></>)}
            {tab === 'draw' && <DrawPanel pen={pen} setPen={setPen} palette={palette} />}
            {tab === 'diary' && <DiaryPanel key={doc._id ? 'd' : 'n'} design={design} page={page} at={time} setAt={setWhen} onRepeat={(repeat) => editPage((p) => ({ ...p, repeat }), 'repeat')}
              onAdd={(p, size) => { const [w, h] = DIARY_SIZES[size]; insertPage(resizeDesign({ w, h, pages: [p] }, design.w, design.h).pages[0]) }} />}
            {tab === 'layers' && <LayersPanel els={page.els} sel={sel} onSelect={(id) => setSel([id])} onMove={reorder} onLock={(id) => patch([id], (e) => ({ lock: !e.lock }))} />}
            {tab === 'brand' && <BrandPanel user={user} brand={brand} setBrand={setBrand} onError={setError} needPro={needPro} onLogo={(url) => addImage(uid(), url).catch((e) => setError(e.message))} />}
          </aside>
        )}

        <section className="work">
          <div className="context" role="toolbar" aria-label={tr('තෝරපු දේ වෙනස් කරන්න')}>
            {!chosen.length && <span className="note">{tr('දෙයක් ඔබලා තෝරන්න. අකුරු වෙනස් කරන්න දෙපාරක් ඔබන්න.')}</span>}
            {chosen.length > 0 && chosen.every((e) => e.type === 'text') && <>
              <select aria-label="Font" value={chosen[0].family} onChange={(e) => set({ family: e.target.value })}>{Object.entries(FONT_NAMES).map(([k, n]) => <option key={k} value={k} style={{ fontFamily: FONTS[k] }}>{n}</option>)}</select>
              <button aria-label={tr('අකුරු පොඩි කරන්න')} onClick={() => patch(sel, (e) => ({ size: Math.max(6, e.size / 1.1) }), 'size')}>−</button>
              <input className="num" type="number" aria-label={tr('අකුරු size')} min="6" max="900" value={Math.round(chosen[0].size)} onChange={(e) => { const n = Number(e.target.value); if (n >= 6 && n <= 900) set({ size: n }) }} />
              <button aria-label={tr('අකුරු ලොකු කරන්න')} onClick={() => patch(sel, (e) => ({ size: Math.min(900, e.size * 1.1) }), 'size')}>+</button>
              <ColorBtn label={tr('අකුරු පාට')} value={chosen[0].color} extra={palette} onChange={(color) => set({ color })} />
              <button aria-pressed={chosen[0].bold} aria-label="Bold" onClick={() => set({ bold: !chosen[0].bold })}><b>B</b></button>
              <button aria-pressed={chosen[0].italic} aria-label="Italic" onClick={() => set({ italic: !chosen[0].italic })}><i>I</i></button>
              <button aria-pressed={chosen[0].underline} aria-label="Underline" onClick={() => set({ underline: !chosen[0].underline })}><u>U</u></button>
              <select aria-label={tr('පෙළ ගැස්ම')} value={chosen[0].align} onChange={(e) => set({ align: e.target.value })}><option value="left">{tr('වමට')}</option><option value="center">{tr('මැදට')}</option><option value="right">{tr('දකුණට')}</option></select>
              <details className="pop"><summary>Effects</summary><div className="pop-body">
                <label>Effect<select value={chosen[0].effect} onChange={(e) => set({ effect: e.target.value })}><option value="none">{tr('නැත')}</option><option value="shadow">{tr('සෙවණැල්ල')}</option><option value="outline">{tr('දාරය')}</option><option value="highlight">Highlight</option></select></label>
                <label>{tr('Effect පාට')}<input type="color" value={chosen[0].color2} onChange={(e) => set({ color2: e.target.value })} /></label>
                <label>{tr('පේළි අතර පරතරය')}<input type="range" min="0.9" max="2.4" step="0.05" value={chosen[0].lh} onChange={(e) => set({ lh: Number(e.target.value) })} /></label>
              </div></details>
              {one && <button onClick={() => setEditing(one.id)} disabled={one.lock}>{tr('අකුරු ලියන්න')}</button>}
            </>}
            {chosen.length > 0 && chosen.every((e) => ['shape', 'icon', 'draw'].includes(e.type)) && <>
              <ColorBtn label={tr('පාට')} value={chosen[0].fill} extra={palette} none={one?.type === 'shape' && !LINES.includes(one.shape)} onChange={(fill) => set({ fill })} />
              {chosen.every((e) => e.type === 'shape' && !LINES.includes(e.shape)) && <><ColorBtn label={tr('දාරයේ පාට')} value={chosen[0].stroke} extra={palette} onChange={(stroke) => set({ stroke, ...(!chosen[0].sw && { sw: unit * 0.006 }) }, 'stroke')} /><label className="inline">{tr('දාරය')}<input type="range" min="0" max={unit * 0.04} step="1" value={chosen[0].sw} onChange={(e) => set({ sw: Number(e.target.value) })} /></label>
                <details className="pop"><summary>Effects</summary><div className="pop-body">
                  <label className="tick"><input type="checkbox" checked={Boolean(chosen[0].fill2)} onChange={(e) => set({ fill2: e.target.checked ? '#ff7a5c' : '', ...(chosen[0].fill === 'none' && { fill: '#1433c4' }) }, 'fill2')} /> {tr('පාට දෙකක මිශ්‍රණයක්')}</label>
                  {chosen[0].fill2 && <div className="row"><label>{tr('දෙවෙනි පාට')}<input type="color" value={chosen[0].fill2} onChange={(e) => set({ fill2: e.target.value })} /></label><label>{tr('දිශාව')}<select value={chosen[0].gdir || 'diag'} onChange={(e) => set({ gdir: e.target.value })}><option value="diag">↘</option><option value="right">→</option><option value="down">↓</option><option value="radial">◎</option></select></label></div>}
                  <b>{tr('සෙවණැල්ල')}</b><ShadowFields e={chosen[0]} onSet={set} extra={palette} />
                </div></details></>}
              {one?.type === 'draw' && <label className="inline">{tr('ඝනකම')}<input type="range" min={unit * 0.002} max={unit * 0.08} step="0.5" value={one.pen} onChange={(e) => set({ pen: Number(e.target.value) })} /></label>}
              {one && LINES.includes(one.shape) && <label className="inline">{tr('ඝනකම')}<input type="range" min="2" max={unit * 0.05} value={one.h} onChange={(e) => set({ h: Number(e.target.value) })} /></label>}
            </>}
            {one?.type === 'image' && <>
              <select aria-label={tr('Photo හැඩය')} value={one.mask} onChange={(e) => set({ mask: e.target.value })}>{Object.entries(MASKS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
              <button className="strong" aria-pressed={tab === 'photo'} onClick={() => setTab('photo')}><Ico name="spark" size={16} /> {tr('Photo හදන්න')}</button>
              <button onClick={() => setDialog('crop')}>{tr('කපන්න')}</button>
              <button onClick={() => setDialog('replace')}>{tr('මාරු කරන්න')}</button>
              <details className="pop"><summary>{tr('දාරය')}</summary><div className="pop-body">
                {[['fx', tr('කැපුම වම / දකුණ'), 0, 100], ['fy', tr('කැපුම උඩ / යට'), 0, 100]].map(([k, n, a, b]) => <label key={k}>{n}<input type="range" min={a} max={b} value={one[k]} onChange={(e) => set({ [k]: Number(e.target.value) })} /></label>)}
                <label>{tr('ළං කරන්න')}<input type="range" min="1" max="4" step="0.05" value={one.zoom} onChange={(e) => set({ zoom: Number(e.target.value) })} /></label>
                <label>{tr('දාරය')}<input type="range" min="0" max={unit * 0.04} value={one.sw} onChange={(e) => set({ sw: Number(e.target.value) })} /></label>
                <label>{tr('දාරයේ පාට')}<input type="color" value={one.stroke} onChange={(e) => set({ stroke: e.target.value })} /></label>
                <button onClick={() => set({ fx: 50, fy: 50, zoom: 1, sw: 0 }, 'reset')}>{tr('මුල් තත්ත්වයට')}</button>
              </div></details>
              <button onClick={() => set({ flip: !one.flip })}>{tr('පෙරළන්න')}</button>
              <button onClick={() => { editPage((p) => ({ ...p, bg: { type: 'image', asset: one.asset }, els: p.els.filter((e) => e.id !== one.id) })); setSel([]) }}>{tr('පසුබිමට දාන්න')}</button>
              <button disabled={busy} onClick={cutOut}>{tr('Background අයින් කරන්න')} <ProBadge /></button>
            </>}
            {chosen.length > 0 && <>
              <details className="pop"><summary>{tr('පිහිටීම')}</summary><div className="pop-body">
                <div className="align-grid">{[['left', tr('වම')], ['centre', tr('මැද')], ['right', tr('දකුණ')], ['top', tr('උඩ')], ['middle', tr('හරි මැද')], ['bottom', tr('යට')]].map(([k, n]) => <button key={k} onClick={() => align(k)}>{n}</button>)}</div>
                {one && <div className="align-grid two"><button onClick={() => reorder(one.id, Infinity)}>{tr('ඉස්සරහටම')}</button><button onClick={() => reorder(one.id, -Infinity)}>{tr('පිටිපස්සටම')}</button></div>}
              </div></details>
              <details className="pop"><summary>{tr('විනිවිද')}</summary><div className="pop-body"><label>Opacity {Math.round(chosen[0].opacity)}%<input type="range" min="0" max="100" value={chosen[0].opacity} onChange={(e) => set({ opacity: Number(e.target.value) })} /></label><label>{tr('යට පාටට මිශ්‍ර කරන්න')}<select value={chosen[0].blend || ''} onChange={(e) => set({ blend: e.target.value })}>{Object.entries(BLENDS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label></div></details>
              <button onClick={duplicate}>{tr('Copy එකක්')}</button>
              <button aria-pressed={Boolean(chosen[0].lock)} onClick={() => set({ lock: !chosen[0].lock })}>{chosen[0].lock ? 'Unlock' : 'Lock'}</button>
              <button onClick={remove} disabled={chosen.every((e) => e.lock)}>{tr('මකන්න')}</button>
            </>}
          </div>
          {error && <p className="error studio-error" role="alert">{error} <button onClick={() => setError('')} aria-label={tr('වහන්න')}>✕</button></p>}

          <div className="scroller" ref={scroller} onPointerDown={(e) => { if (e.target === e.currentTarget) { setSel([]); setEditing(null) } }} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const files = [...e.dataTransfer.files]; if (files.length) addFiles(files, at(e)) }}>
            <div className={'stage' + (tab === 'draw' ? ' drawing' : '')} ref={stage} style={{ width: design.w * z, height: design.h * z }} onPointerDown={stageDown} onDoubleClick={stageDouble}>
              <canvas ref={canvas} role="img" aria-label={tr('Design එක')} />
              {guides.map(([axis, v]) => <i key={axis} className={'guide ' + axis} style={axis === 'x' ? { left: v * z } : { top: v * z }} />)}
              {ink && <svg className="ink" viewBox={`0 0 ${design.w} ${design.h}`}><path d={`M${ink}${ink.includes('L') ? '' : ` L${ink}`}`} fill="none" stroke={pen.color} strokeWidth={(pen.width / 100) * unit} strokeLinecap="round" strokeLinejoin="round" opacity={pen.opacity / 100} /></svg>}
              {marquee && <i className="marquee" style={{ left: marquee.x * z, top: marquee.y * z, width: marquee.w * z, height: marquee.h * z }} />}
              {chosen.map((e) => (
                <div key={e.id} className={'sel' + (e.lock ? ' locked' : '')} style={box(e)}>
                  {one && !e.lock && !editing && <>
                    {[[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]].filter(([x, y]) => (x && y) || (!['icon', 'draw'].includes(e.type) && (x || e.type !== 'text') && !(y && LINES.includes(e.shape)))).map(([x, y]) => (
                      <span key={`${x}${y}`} className={'handle' + (x && y ? '' : x ? ' side' : ' flat')} style={{ left: `${(x + 1) * 50}%`, top: `${(y + 1) * 50}%`, cursor: x && y ? (x === y ? 'nwse-resize' : 'nesw-resize') : x ? 'ew-resize' : 'ns-resize' }} onPointerDown={(ev) => startResize(ev, x, y)} />
                    ))}
                    <span className="handle spin" title={tr('කරකවන්න')} onPointerDown={startRotate}>↻</span>
                  </>}
                </div>
              ))}
              {editEl && <div className="text-edit" style={box(editEl)} onPointerDown={(e) => e.stopPropagation()}>
                <SInput key={editEl.id} multiline autoFocus onFocus={(e) => e.target.select()} aria-label={tr('අකුරු')} spellCheck={false} value={editEl.text} onChange={(text) => patch([editEl.id], { text }, 'type' + editEl.id)}
                  style={{ fontFamily: FONTS[editEl.family], fontSize: editEl.size * z, lineHeight: editEl.lh, fontWeight: editEl.bold ? 700 : 400, fontStyle: editEl.italic ? 'italic' : 'normal', textAlign: editEl.align, color: editEl.color }} />
              </div>}
            </div>
          </div>

          <div className="pages">
            <div className="page-strip">{design.pages.map((p, i) => <button key={p.id} aria-label={tr('පිටුව {0}', i + 1)} aria-current={i === index} onClick={() => { setPi(i); setSel([]); setEditing(null) }}><PageThumb design={design} page={p} width={110} /><span>{i + 1}{p.repeat && ` × ${times(p.repeat)}`}</span></button>)}
              <button className="add-page" onClick={() => insertPage(blankPage())} aria-label={tr('අලුත් පිටුවක්')}>+</button></div>
            <div className="page-tools">
              <button onClick={() => movePage(-1)} disabled={!index} aria-label={tr('පිටුව ඉස්සරහට')}>←</button><button onClick={() => movePage(1)} disabled={index === design.pages.length - 1} aria-label={tr('පිටුව පිටිපස්සට')}>→</button>
              <button onClick={copyPage}>{tr('පිටුව copy')}</button><button onClick={dropPage} disabled={design.pages.length < 2}>{tr('පිටුව මකන්න')}</button>
              <button aria-label={tr('පොඩි කරන්න')} onClick={() => setZoom(Math.max(0.05, z / 1.2))}>−</button><button onClick={() => setZoom(0)} title={tr('තිරයට ගැළපෙන්න')}>{Math.round(z * 100)}%</button><button aria-label={tr('ලොකු කරන්න')} onClick={() => setZoom(Math.min(4, z * 1.2))}>+</button>
            </div>
          </div>
        </section>
      </div>

      {dialog === 'crop' && one?.type === 'image' && <CropDialog url={design.assets[one.asset]} start={one.crop} onDone={cropPhoto} close={() => setDialog('')} />}
      {dialog === 'erase' && one?.type === 'image' && <EraseDialog url={design.assets[one.asset]} close={() => setDialog('')} onDone={(url) => { const asset = uid(); const now = latest.current.data; commit(withPage({ ...now, assets: { ...now.assets, [asset]: url } }, (p) => ({ ...p, els: p.els.map((e) => (e.id === one.id ? { ...e, asset } : e)) }))); setDialog('') }} />}
      {dialog === 'replace' && one?.type === 'image' && <LibraryDialog onPick={(u) => replacePhoto(one.id, u.url)} close={() => setDialog('')} />}
      {['download', 'pro', 'resize'].includes(dialog) && <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && setDialog('')}><div className="dialog" role="dialog" aria-modal="true">
        <button className="shut" onClick={() => setDialog('')} aria-label={tr('වහන්න')}>✕</button>
        {dialog === 'download' && <DownloadForm user={user} design={design} busy={busy} done={done} onGo={exportAs} needPro={needPro} />}
        {dialog === 'pro' && <ProInfo user={user} />}
        {dialog === 'resize' && <ResizeForm design={design} onGo={(w, h) => { commit(resizeDesign(latest.current.data, w, h)); setSel([]); setZoom(0); setDialog('') }} />}
      </div></div>}
      {present && <Present design={design} page={page} n={index} onNext={() => (index < design.pages.length - 1 ? setPi(index + 1) : setPresent(false))} onClose={() => setPresent(false)} />}
    </div>
  )
}

// How large the picture is made. Larger than the design itself comes with Pro.
const BIGGEST = 8000
function DownloadForm({ user, design, busy, done, onGo, needPro }) {
  const [o, setO] = useState({ format: design.diary ? 'pdf' : 'png', layout: 'one', pages: '', size: '1', width: design.w, paper: 'own', transparent: false, all: true })
  const pages = o.format === 'pdf' ? countOf(design.pages) : design.pages.length
  const chosen = o.all ? pickPages(o.pages, pages).length : 1
  const most = Math.min(4, BIGGEST / Math.max(design.w, design.h))
  const scale = o.size === 'own' ? (Number(o.width) || 0) / design.w : Number(o.size)
  const ok = chosen > 0 && scale > 0 && scale <= most && design.w * scale >= 50
  const at = (k) => `${Math.round(design.w * k)} × ${Math.round(design.h * k)} px`
  const locked = (k) => k > 1 && !user.pro
  const proSet = (change) => (user.pro ? setO({ ...o, ...change }) : needPro())
  const sizes = [['0.5', tr('පොඩි (WhatsApp වලට)')], ['1', tr('සාමාන්‍ය')], ['2', tr('ලොකු (print වලට)')], ['3', tr('ගොඩක් ලොකු (banner වලට)')]].filter(([k]) => Number(k) <= most)
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (locked(scale)) needPro(); else if (ok) onGo({ ...o, scale }) }}>
      <h2>Download</h2>
      <label>{tr('File වර්ගය')}<select value={o.format} onChange={(e) => setO({ ...o, format: e.target.value })}><option value="png">{tr('PNG (post වලට හොඳම)')}</option><option value="jpg">{tr('JPG (පොඩි file)')}</option><option value="pdf">{tr('PDF (print වලට)')}</option></select></label>
      {o.format === 'pdf' && <label>{tr('කොළයේ ප්‍රමාණය')}<select value={o.paper} onChange={(e) => setO({ ...o, paper: e.target.value })}><option value="own">{tr('Design එකේම ප්‍රමාණය')}</option><SizeOptions /></select></label>}
      <div className="take-sizes" role="group" aria-label={tr('පින්තූරයේ ප්‍රමාණය')}><b>{o.format === 'pdf' ? tr('පැහැදිලිකම') : tr('පින්තූරයේ ප්‍රමාණය')}</b>
        {sizes.map(([k, n]) => <button type="button" key={k} aria-pressed={o.size === k} onClick={() => (locked(Number(k)) ? needPro() : setO({ ...o, size: k }))}><span>{n}{locked(Number(k)) && <ProBadge />}</span><small>{at(Number(k))}</small></button>)}
        {o.format !== 'pdf' && <button type="button" aria-pressed={o.size === 'own'} onClick={() => setO({ ...o, size: 'own' })}><span>{tr('මගේම ප්‍රමාණයක්')}</span><small>{o.size === 'own' && ok ? at(scale) : 'px'}</small></button>}</div>
      {o.size === 'own' && o.format !== 'pdf' && <label>{tr('පළල (px)')}<input type="number" min="50" max={Math.floor(design.w * most)} value={o.width} onChange={(e) => setO({ ...o, width: e.target.value })} /><small>{ok ? tr('උස ඉබේම ගැළපෙනවා.') : tr('50 ත් {0} ත් අතර ගණනක් දාන්න.', Math.floor(design.w * most))}{locked(scale) && <> <ProBadge /></>}</small></label>}
      {pages > 1 && <label className="tick"><input type="checkbox" checked={o.all} onChange={(e) => setO({ ...o, all: e.target.checked })} /> {tr('පිටු {0}ම', pages)}</label>}
      {o.format === 'pdf' && pages > 1 && o.all && <>
        {design.h > design.w && <label>{tr('කොළයක පිටු')}<select value={o.layout} onChange={(e) => setO({ ...o, layout: e.target.value })}><option value="one">{tr('පිටුව ගානේ කොළයක්')}</option><option value="two">{tr('පිටු 2ක් එක ළඟ')}</option><option value="booklet">{tr('පොතක් වගේ (මැදින් නවන්න)')}</option></select></label>}
        <label>{tr('පිටු')}<input value={o.pages} inputMode="numeric" placeholder={`1 – ${pages}`} onChange={(e) => setO({ ...o, pages: e.target.value })} /><small>{chosen ? tr('පිටු {0}ක් ගන්නවා.', chosen) : tr('එහෙම පිටුවක් නැහැ.')}</small></label>
        {o.layout === 'booklet' && chosen > 80 && <p className="note">{tr('නවන පොතකට පිටු 80ට වඩා වැඩියි. මාසෙන් මාසෙට කොටස් කරලා ගන්න, නැත්නම් print shop එකකට සාමාන්‍ය PDF එක දෙන්න.')}</p>}</>}
      {design.pages.some((p) => p.repeat) && o.format !== 'pdf' && <p className="note">{tr('පින්තූර විදිහට ගද්දී repeat වෙන පිටුවකින් එකයි එන්නේ. සම්පූර්ණ පොතට PDF තෝරන්න.')}</p>}
      {o.format === 'png' && <label className="tick"><input type="checkbox" checked={o.transparent} onChange={(e) => proSet({ transparent: e.target.checked })} /> {tr('පසුබිම නැතුව')} <ProBadge /></label>}
      {!user.pro && <p className="note">{tr('මේ මාසයේ නොමිලේ downloads:')} {user.used} / {user.freeLimit}</p>}
      <button className="gold" disabled={busy || !ok}>{busy ? (o.format === 'pdf' && chosen > 1 ? tr('හැදෙමින්… {0} / {1}', done, chosen) : tr('හැදෙමින්…')) : 'Download'}</button>
    </form>
  )
}

// The small mark on what a free account downloads.
function stamp(canvas) {
  const c = canvas.getContext('2d')
  const size = Math.max(12, Math.round(canvas.width / 48))
  c.save()
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.font = `600 ${size}px system-ui, sans-serif`
  c.textAlign = 'right'; c.textBaseline = 'bottom'
  c.lineWidth = size / 5; c.strokeStyle = 'rgba(255,255,255,.8)'; c.fillStyle = 'rgba(13,20,56,.65)'
  c.strokeText('RawDesign', canvas.width - size, canvas.height - size / 2)
  c.fillText('RawDesign', canvas.width - size, canvas.height - size / 2)
  c.restore()
}

export function ProInfo({ user }) {
  return (
    <div className="pro-info">
      <h2><Ico name="crown" size={26} /> RawDesign Pro</h2>
      <ul>
        <li><b>{tr('සීමාවක් නැති downloads.')}</b> {tr('නොමිලේ plan එකේ මාසෙට {0}යි.', user.freeLimit)}</li>
        <li><b>{tr('Word download, logo, පිළිතුරු පත්‍රය, premium templates.')}</b></li>
        <li><b>{tr('RawDesign ලකුණ නැති files.')}</b></li>
        <li><b>Brand kit.</b> {tr('පන්තියේ පාට සහ logo එක හැම design එකකම.')}</li>
        <li><b>Resize.</b> {tr('එක design එකක් post, story, cover විදිහට.')}</li>
        <li><b>{tr('Photo background අයින් කිරීම.')}</b> {tr('එක පාට පසුබිමක් තියෙන photo වලට.')}</li>
        <li><b>{tr('පසුබිම නැති PNG සහ දෙගුණයක් ලොකු files.')}</b></li>
      </ul>
      <table className="plan-table"><tbody>{PLANS.map(([name, cost]) => <tr key={cost}><td>{name}</td><td><b>{cost}</b></td></tr>)}</tbody></table>
      {user.trial > 0 && <p>{tr('Pro trial එක ඉවර වෙන්න තව දවස් {0}යි.', user.trial)}</p>}
      <p>{user.pro && !user.trial ? tr('ඔබට දැනටමත් Pro තියෙනවා.') : <>{tr('Pro ගන්න WhatsApp එකෙන් ඔබේ email එක ({0}) එවන්න.', user.email)} <a href={'https://wa.me/' + CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp 072 361 2940</a></>}</p>
    </div>
  )
}

function ResizeForm({ design, onGo }) {
  const [w, setW] = useState(design.w); const [h, setH] = useState(design.h)
  const ok = [w, h].every((n) => n >= 200 && n <= 3000)
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ok) onGo(w, h) }}>
      <h2>{tr('Size එක මාරු කරන්න')}</h2>
      <div className="size-list">{Object.entries(PRESETS).map(([k, p]) => <button type="button" key={k} disabled={p.w === design.w && p.h === design.h} onClick={() => onGo(p.w, p.h)}>{p.name}<small>{p.w} × {p.h}</small></button>)}</div>
      <div className="row"><label>{tr('පළල')}<input type="number" min="200" max="3000" value={w} onChange={(e) => setW(Number(e.target.value))} /></label><label>{tr('උස')}<input type="number" min="200" max="3000" value={h} onChange={(e) => setH(Number(e.target.value))} /></label></div>
      <button className="gold" disabled={!ok}>{tr('මාරු කරන්න')}</button>
      <p className="note">{tr('වැරදුණොත් Ctrl + Z ඔබන්න.')}</p>
    </form>
  )
}

function Present({ design, page, n, onNext, onClose }) {
  const ref = useRef(null)
  const shut = useRef(onClose); shut.current = onClose
  useEffect(() => {
    let entered = false
    const gone = () => { if (document.fullscreenElement) entered = true; else if (entered) shut.current() }
    document.addEventListener('fullscreenchange', gone)
    ref.current.requestFullscreen?.().catch(() => {})
    return () => { document.removeEventListener('fullscreenchange', gone); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}) }
  }, [])
  return (
    <div className="present" ref={ref} onClick={onNext}>
      <div style={{ aspectRatio: `${design.w} / ${design.h}`, width: `min(100vw, ${(100 * design.w) / design.h}vh)` }}><PageThumb design={design} page={page} width={Math.min(1920, design.w)} /></div>
      <button onClick={(e) => { e.stopPropagation(); onClose() }}>✕ {n + 1} / {design.pages.length}</button>
    </div>
  )
}
