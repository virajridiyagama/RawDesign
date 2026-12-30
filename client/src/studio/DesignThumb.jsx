import { useEffect, useMemo, useRef, useState } from 'react'
import { tr } from '../i18n.js'
import { loadFonts } from '../canvas.js'
import { drawPage, loadAssets } from './render.js'
import { FRESH, PALETTES } from '../templates.js'
import { TOPICS } from './gallery.js'
import { LIBRARY, PRESETS } from './model.js'

export function PageThumb({ design, page, width = 260 }) {
  const ref = useRef(null)
  useEffect(() => {
    let live = true
    Promise.all([loadAssets(design.assets), loadFonts()]).then(([images]) => {
      if (!live || !ref.current) return
      const ctx = ref.current.getContext('2d')
      const s = width / design.w
      ctx.setTransform(s, 0, 0, s, 0, 0)
      drawPage(ctx, design, page, images)
    })
    return () => { live = false }
  }, [design.assets, design.w, design.h, page, width])
  return <canvas ref={ref} className="thumb" width={width} height={Math.round((width * design.h) / design.w)} aria-hidden="true" />
}

// Template pictures are drawn only when they scroll into view, and kept afterwards.
const made = new Map()
export function TemplateThumb({ item }) {
  const ref = useRef(null)
  const key = item.id + item.color
  const [shown, setShown] = useState(null)
  const design = made.get(key) || shown
  useEffect(() => {
    if (made.has(key)) return
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      seen.disconnect()
      loadFonts().then(() => { const d = item.make(item.color); if (made.size > 400) made.clear(); made.set(key, d); setShown(d) })
    }, { rootMargin: '200px' })
    seen.observe(ref.current)
    return () => seen.disconnect()
  }, [key, item])
  const { w, h } = PRESETS[item.preset]
  return <span ref={ref} className="tpl-art" style={{ aspectRatio: `${w} / ${h}` }}>{design && <PageThumb design={design} page={design.pages[0]} />}{design?.pages.length > 1 && <em className="many">{design.pages.length}</em>}</span>
}

export const findTemplates = (query, preset, topic) => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return LIBRARY.filter((t) => {
    if ((preset && t.preset !== preset) || (topic && t.topic !== topic)) return false
    const about = `${t.name} ${t.words} ${PRESETS[t.preset].name} ${t.preset} ${TOPICS[t.topic]}`.toLowerCase()
    return words.every((w) => about.includes(w))
  })
}

export const ColorSets = ({ value, onChange, first }) => (
  <div className="chips">{first}{Object.entries({ ...PALETTES, ...FRESH }).map(([k, [main, accent]]) => <button key={k} type="button" className="chip" aria-label={k} aria-pressed={value === k} style={{ background: `linear-gradient(135deg, ${main} 50%, ${accent} 50%)` }} onClick={() => onChange(k)} />)}</div>
)

// A closer look before opening: every page, any colour set.
export function TemplateDialog({ item, onUse, close }) {
  const [color, setColor] = useState(item.color)
  const [at, setAt] = useState(0)
  const [ready, setReady] = useState(false)
  const box = useRef(null)
  useEffect(() => { loadFonts().then(() => setReady(true)); box.current.focus() }, [])
  const design = useMemo(() => (ready ? item.make(color) : null), [ready, item, color])
  const { name, w, h } = PRESETS[item.preset]
  return (
    <div className="veil" onPointerDown={(e) => e.target === e.currentTarget && close()} onKeyDown={(e) => e.key === 'Escape' && close()}>
      <section className="dialog tpl-look" role="dialog" aria-modal="true" aria-label={item.name} tabIndex={-1} ref={box}>
        <button className="shut" onClick={close} aria-label={tr('වහන්න')}>✕</button>
        <div className="tpl-stage"><div style={{ aspectRatio: `${w} / ${h}`, width: `min(100%, ${(66 * w) / h}vh)` }}>{design && <PageThumb design={design} page={design.pages[at]} width={Math.min(1100, w)} />}</div>
          {design?.pages.length > 1 && <div className="tpl-pages">{design.pages.map((p, i) => <button key={i} aria-label={tr('පිටුව {0}', i + 1)} aria-pressed={i === at} onClick={() => setAt(i)}><PageThumb design={design} page={p} width={120} /></button>)}</div>}
        </div>
        <div className="tpl-about">
          <h2>{item.name}</h2>
          <p className="note">{name} · {w} × {h} px{design?.pages.length > 1 && <> · {tr('පිටු {0}', design.pages.length)}</>}</p>
          <h3>{tr('පාට තෝරන්න')}</h3>
          <ColorSets value={color} onChange={setColor} />
          <button className="gold" onClick={() => onUse({ ...item, color })}>{tr('මේක හදන්න')}</button>
          <p className="note">{tr('අකුරු, පාට, photo ඔක්කොම පස්සේ වෙනස් කරන්න පුළුවන්. පින්තූර තැනට ඔබේ photo එක දාන්න ඒක දෙපාරක් ඔබන්න.')}</p>
        </div>
      </section>
    </div>
  )
}
