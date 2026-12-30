import { tr } from './i18n.js'
import { useEffect, useRef, useState } from 'react'
import { loadFonts } from './canvas.js'
import { SIZES, TEMPLATES, draw } from './templates.js'

export const SAMPLE = { title: tr('විද්‍යාව'), subtitle: tr('පළමු වාරය'), grade: tr('10 ශ්‍රේණිය'), name: tr('ගුරුවරයාගේ නම'), footer: tr('පාසල / ආයතනය') }

// A small live drawing of a template.
export default function Thumb({ kind, template, color, fields = SAMPLE, img = null, width = 300 }) {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)
  const [W, H] = SIZES[kind]
  useEffect(() => { loadFonts().then(() => setReady(true)) }, [])
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    ctx.setTransform(width / W, 0, 0, width / W, 0, 0)
    draw(ctx, kind, { template, color, fields }, img)
  }, [ready, kind, template, color, fields, img, width, W])
  return <canvas ref={ref} className="thumb" width={width} height={Math.round((width * H) / W)} role="img" aria-label={TEMPLATES[template]} />
}
