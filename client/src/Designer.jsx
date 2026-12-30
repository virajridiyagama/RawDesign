import { tr } from './i18n.js'
import { useDeferredValue, useEffect, useRef, useState } from 'react'
import { loadFonts } from './canvas.js'
import SInput from './SInput.jsx'
import Thumb, { SAMPLE } from './Thumb.jsx'
import { COLORS, FIELDS, SIZES, TEMPLATES, draw } from './templates.js'

// Shrinks a chosen photo so the saved design stays small.
function shrink(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const s = Math.min(1, 1000 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = img.width * s
      c.height = img.height * s
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(tr('Photo එක කියවන්න බැහැ.'))) }
    img.src = url
  })
}

export default function Designer({ kind, data, onChange, canvasRef, onError }) {
  const [img, setImg] = useState(null)
  const [ready, setReady] = useState(false)
  const local = useRef(null)
  const ref = canvasRef || local

  useEffect(() => {
    loadFonts().then(() => setReady(true))
  }, [])
  useEffect(() => {
    if (!data.photo) return setImg(null)
    const i = new Image()
    i.onload = () => setImg(i)
    i.src = data.photo
  }, [data.photo])
  useEffect(() => { draw(ref.current.getContext('2d'), kind, data, img) }, [data, img, kind, ready, ref])

  const [W, H] = SIZES[kind]
  // Thumbnails show the user's own words once there is a title; they may lag behind typing.
  const shown = useDeferredValue(data)
  const fields = shown.fields.title ? shown.fields : SAMPLE
  return (
    <div className="split">
      <div className="editor card">
        <div className="picker">
          {Object.entries(TEMPLATES).map(([k, name]) => (
            <button key={k} aria-pressed={data.template === k} onClick={() => onChange({ ...data, template: k })}>
              <Thumb kind={kind} template={k} color={shown.color} fields={fields} img={img} />
              {name}
            </button>
          ))}
        </div>
        <div className="row wrap swatches">
          {Object.entries(COLORS).map(([k, [main]]) => (
            <button key={k} aria-label={k} aria-pressed={data.color === k} className={'swatch' + (data.color === k ? ' on' : '')} style={{ background: main }} onClick={() => onChange({ ...data, color: k })} />
          ))}
        </div>
        {FIELDS[kind].map(([key, label]) => (
          <label key={key}>{label}
            <SInput value={data.fields[key]} onChange={(v) => onChange({ ...data, fields: { ...data.fields, [key]: v } })} />
          </label>
        ))}
        <label>{tr('Photo (අවශ්‍ය නම්)')}
          <input type="file" accept="image/*" onChange={(e) => e.target.files[0] && shrink(e.target.files[0]).then((photo) => onChange({ ...data, photo }), (err) => onError(err.message))} />
        </label>
        {data.photo && <button onClick={() => onChange({ ...data, photo: '' })}>{tr('Photo එක අයින් කරන්න')}</button>}
      </div>
      <div className="preview"><canvas ref={ref} width={W} height={H} /></div>
    </div>
  )
}
